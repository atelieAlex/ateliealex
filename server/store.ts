import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  PRODUCTS,
  type Product,
  type ProductCategory,
  type StoreSettings,
} from '../src/data/products.ts';

export type SaleChannel = 'WhatsApp' | 'Ateliê Presencial' | 'Instagram';
export type SaleStatus = 'concluida' | 'pendente';

export interface SaleItem {
  id: string;
  nome: string;
  categoria: ProductCategory;
  preco: number;
}

export interface SaleRecord {
  id: string;
  cliente: string;
  itens: SaleItem[];
  total: number;
  canal: SaleChannel;
  status: SaleStatus;
  criadoEm: string;
}

export type FinancialEntryType = 'despesa' | 'receita';

export interface FinancialEntry {
  id: string;
  tipo: FinancialEntryType;
  titulo: string;
  categoria: string;
  valor: number;
  data: string;
  observacao?: string;
}

export interface StoreData {
  products: Product[];
  sales: SaleRecord[];
  expenses: FinancialEntry[];
  settings: StoreSettings;
  visitCount: number;
  dailyVisits: Record<string, number>;
  lastVisitAt: string | null;
  adminCredentialHash: string | null;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_FILE = path.resolve(DATA_DIR, 'atelier-store.json');

function assertConfinedStorePath(targetPath: string): void {
  if (!targetPath.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Caminho de armazenamento fora do diretório permitido.');
  }
}

export function getTodayKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

function buildInitialSalesFromCatalog(products: Product[]): SaleRecord[] {
  const soldItems = products.filter((p) => p.status === 'vendido');
  const now = Date.now();
  return soldItems.map((item, idx) => ({
    id: `venda-${item.id}`,
    cliente: idx === 0 ? 'Coleção Particular · São Paulo' : 'Acervo Privado · Rio Branco',
    itens: [
      {
        id: item.id,
        nome: item.nome,
        categoria: item.categoria,
        preco: item.preco,
      },
    ],
    total: item.preco,
    canal: idx % 2 === 0 ? 'Ateliê Presencial' : 'WhatsApp',
    status: 'concluida',
    criadoEm: new Date(now - (idx + 1) * 1000 * 60 * 60 * 24 * 2).toISOString(),
  }));
}

function buildInitialExpenses(): FinancialEntry[] {
  const now = Date.now();
  return [
    {
      id: 'fin-init-1',
      tipo: 'despesa',
      titulo: 'Tintas a óleo finas & médium dammar',
      categoria: 'Tintas e Pigmentos',
      valor: 420,
      data: new Date(now - 1000 * 60 * 60 * 24 * 5).toISOString(),
      observacao: 'Reposição de pigmentos ocre, terra sombra e linhaça.',
    },
    {
      id: 'fin-init-2',
      tipo: 'despesa',
      titulo: 'Caixas em nogueira & folhas de ouro',
      categoria: 'Madeira e Molduras',
      valor: 310,
      data: new Date(now - 1000 * 60 * 60 * 24 * 3).toISOString(),
      observacao: 'Lote artesanal para linha decoupage.',
    },
  ];
}

function createInitialStore(): StoreData {
  const products = PRODUCTS.map((item) => ({...item}));
  return {
    products,
    sales: buildInitialSalesFromCatalog(products),
    expenses: buildInitialExpenses(),
    settings: {hideSoldInStorefront: false},
    visitCount: 0,
    dailyVisits: {},
    lastVisitAt: null,
    adminCredentialHash: null,
  };
}

export function loadStore(): StoreData {
  assertConfinedStorePath(STORE_FILE);
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, {recursive: true});
  }

  if (!fs.existsSync(STORE_FILE)) {
    const initial = createInitialStore();
    saveStore(initial);
    return initial;
  }

  try {
    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    const products = Array.isArray(parsed.products)
      ? parsed.products
      : PRODUCTS.map((p) => ({...p}));

    const visitCount =
      typeof parsed.visitCount === 'number' &&
      Number.isFinite(parsed.visitCount) &&
      parsed.visitCount >= 0
        ? Math.floor(parsed.visitCount)
        : 0;

    const dailyVisits: Record<string, number> = {};
    if (parsed.dailyVisits && typeof parsed.dailyVisits === 'object') {
      for (const [day, count] of Object.entries(parsed.dailyVisits)) {
        if (/^\d{4}-\d{2}-\d{2}$/.test(day) && typeof count === 'number' && count >= 0) {
          dailyVisits[day] = Math.floor(count);
        }
      }
    } else if (visitCount > 0) {
      dailyVisits[getTodayKey()] = visitCount;
    }

    const sales = Array.isArray(parsed.sales)
      ? parsed.sales
      : buildInitialSalesFromCatalog(products);

    const expenses = Array.isArray(parsed.expenses)
      ? parsed.expenses
      : buildInitialExpenses();

    const settings: StoreSettings = {
      hideSoldInStorefront: Boolean(parsed.settings?.hideSoldInStorefront),
    };

    return {
      products,
      sales,
      expenses,
      settings,
      visitCount,
      dailyVisits,
      lastVisitAt: typeof parsed.lastVisitAt === 'string' ? parsed.lastVisitAt : null,
      adminCredentialHash:
        typeof parsed.adminCredentialHash === 'string' ? parsed.adminCredentialHash : null,
    };
  } catch {
    const fallback = createInitialStore();
    saveStore(fallback);
    return fallback;
  }
}

export function saveStore(data: StoreData): void {
  assertConfinedStorePath(STORE_FILE);
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, {recursive: true});
  }
  const tmpFile = path.resolve(DATA_DIR, `atelier-store.${process.pid}.tmp.json`);
  assertConfinedStorePath(tmpFile);
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpFile, STORE_FILE);
}

export function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasscodeHash(passcode: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  if (!salt || !originalHex) return false;
  const derived = crypto.scryptSync(passcode, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

export function constantTimeCompareStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}
