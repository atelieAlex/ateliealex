import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import express, {type NextFunction, type Request, type Response} from 'express';
import {
  constantTimeCompareStrings,
  getTodayKey,
  hashPasscode,
  loadStore,
  saveStore,
  verifyPasscodeHash,
  type FinancialEntry,
  type FinancialEntryType,
  type SaleChannel,
  type SaleItem,
  type SaleRecord,
  type SaleStatus,
} from './server/store.ts';
import type {BaseProductStatus, Product, ProductCategory} from './src/data/products.ts';

const PORT = Number(process.env.PORT || 3000);
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Ephemeral fallback secret per server process when SESSION_SECRET is not set
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

const VALID_STATUSES: BaseProductStatus[] = [
  'disponivel',
  'sob_encomenda',
  'vendido',
  'rascunho',
];

interface SessionPayload {
  role: 'admin';
  iat: number;
  exp: number;
}

function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE ?? '').trim();
}

function signSessionToken(): {token: string; expiresAt: number} {
  const now = Date.now();
  const payload: SessionPayload = {
    role: 'admin',
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  return {
    token: `${encodedPayload}.${signature}`,
    expiresAt: payload.exp,
  };
}

function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  const sigBuf = Buffer.from(signature, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8'),
    ) as SessionPayload;
    if (payload.role !== 'admin' || typeof payload.exp !== 'number' || payload.exp <= Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match ? match[1] : null;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token || !verifySessionToken(token)) {
    res.status(401).json({error: 'Sessão administrativa expirada ou não autenticada.'});
    return;
  }
  next();
}

function sanitizeImageUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/src/assets/')) return trimmed;

  // Allow strictly raster base64 uploads from mobile gallery/camera (no SVG/HTML)
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    if (trimmed.length <= 1_500_000) {
      return trimmed;
    }
    return undefined;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function sanitizePhotosArray(raw: unknown): string[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const cleaned: string[] = [];
  for (const item of raw.slice(0, 6)) {
    const valid = sanitizeImageUrl(item);
    if (valid) cleaned.push(valid);
  }
  return cleaned;
}

function getPublicProducts(products: Product[], hideSold: boolean): Product[] {
  return products
    .filter((p) => {
      if (p.status === 'rascunho') return false;
      if (hideSold && p.status === 'vendido') return false;
      return true;
    })
    .map(({custo: _custo, ...publicFields}) => publicFields);
}

function validateProductPayload(
  body: Record<string, unknown>,
  existing?: Product,
): {valid: true; data: Omit<Product, 'id'>} | {valid: false; error: string} {
  const nome = typeof body.nome === 'string' ? body.nome.trim() : '';
  const tecnica = typeof body.tecnica === 'string' ? body.tecnica.trim() : '';
  const dimensoes = typeof body.dimensoes === 'string' ? body.dimensoes.trim() : '';
  const materiais = typeof body.materiais === 'string' ? body.materiais.trim() : '';
  const descricao = typeof body.descricao === 'string' ? body.descricao.trim() : '';
  const alt =
    typeof body.alt === 'string' && body.alt.trim()
      ? body.alt.trim()
      : `${nome} — obra artesanal do Ateliê Alex`;

  const categoria = body.categoria as ProductCategory;
  const status = body.status as BaseProductStatus;
  const preco = Number(body.preco);

  let custo = existing?.custo;
  if ('custo' in body) {
    if (body.custo === '' || body.custo === null || body.custo === undefined) {
      custo = undefined;
    } else {
      const parsedCost = Number(body.custo);
      if (!Number.isFinite(parsedCost) || parsedCost < 0 || parsedCost > 10_000_000) {
        return {valid: false, error: 'Informe um custo de produção válido (zero ou positivo).'};
      }
      custo = Math.round(parsedCost * 100) / 100;
    }
  }

  if (!nome || nome.length > 140) {
    return {valid: false, error: 'Informe um título válido com até 140 caracteres.'};
  }
  if (categoria !== 'pintura' && categoria !== 'decoupage') {
    return {valid: false, error: 'Categoria inválida.'};
  }
  if (!VALID_STATUSES.includes(status)) {
    return {valid: false, error: 'Status inválido.'};
  }
  if (!Number.isFinite(preco) || preco <= 0 || preco > 10_000_000) {
    return {valid: false, error: 'Informe um preço válido maior que zero.'};
  }
  if (!tecnica || tecnica.length > 180) {
    return {valid: false, error: 'Informe a técnica utilizada (até 180 caracteres).'};
  }
  if (!dimensoes || dimensoes.length > 80) {
    return {valid: false, error: 'Informe as dimensões da peça.'};
  }
  if (!materiais || materiais.length > 500) {
    return {valid: false, error: 'Informe os materiais utilizados (até 500 caracteres).'};
  }
  if (!descricao || descricao.length > 1500) {
    return {valid: false, error: 'Informe a descrição da obra (até 1500 caracteres).'};
  }

  let fotos = existing?.fotos;
  if ('fotos' in body) {
    fotos = sanitizePhotosArray(body.fotos);
  }

  let imagem = existing?.imagem;
  if ('imagem' in body) {
    if (typeof body.imagem === 'string' && body.imagem.trim() === '') {
      imagem = fotos && fotos.length > 0 ? fotos[0] : undefined;
    } else {
      const sanitized = sanitizeImageUrl(body.imagem);
      if (!sanitized) {
        return {
          valid: false,
          error: 'URL ou imagem inválida. Utilize foto JPG/PNG/WebP ou endereço http(s).',
        };
      }
      imagem = sanitized;
    }
  } else if (fotos && fotos.length > 0) {
    imagem = fotos[0];
  }

  if (imagem && (!fotos || fotos.length === 0)) {
    fotos = [imagem];
  }

  return {
    valid: true,
    data: {
      nome,
      categoria,
      tecnica,
      dimensoes,
      materiais,
      preco: Math.round(preco * 100) / 100,
      custo,
      status,
      imagem,
      fotos,
      svgArtworkId: imagem ? undefined : existing?.svgArtworkId,
      alt: alt.slice(0, 260),
      descricao,
    },
  };
}

function buildSaleItemsFromIds(productIds: unknown, products: Product[]): SaleItem[] | null {
  if (!Array.isArray(productIds) || productIds.length === 0 || productIds.length > 20) {
    return null;
  }
  const uniqueIds = Array.from(
    new Set(productIds.filter((id): id is string => typeof id === 'string' && id.trim().length > 0)),
  );
  if (uniqueIds.length === 0) return null;

  const items: SaleItem[] = [];
  for (const id of uniqueIds) {
    const product = products.find((p) => p.id === id);
    if (!product) return null;
    items.push({
      id: product.id,
      nome: product.nome,
      categoria: product.categoria,
      preco: product.preco,
    });
  }
  return items;
}

async function startServer() {
  const app = express();
  app.use(express.json({limit: '2mb'}));

  // Ensure initial store file exists on boot
  loadStore();

  // ============================
  // Public Storefront API
  // ============================
  app.get('/api/products', (_req, res) => {
    const store = loadStore();
    res.json({
      products: getPublicProducts(store.products, store.settings.hideSoldInStorefront),
      settings: store.settings,
    });
  });

  app.get('/api/visits', (_req, res) => {
    const store = loadStore();
    res.json({
      visitCount: store.visitCount,
      dailyVisits: store.dailyVisits,
      lastVisitAt: store.lastVisitAt,
    });
  });

  app.post('/api/visits', (_req, res) => {
    const store = loadStore();
    const today = getTodayKey();
    store.visitCount += 1;
    store.dailyVisits[today] = (store.dailyVisits[today] ?? 0) + 1;
    store.lastVisitAt = new Date().toISOString();
    saveStore(store);
    res.json({
      visitCount: store.visitCount,
      dailyVisits: store.dailyVisits,
      lastVisitAt: store.lastVisitAt,
    });
  });

  // Public WhatsApp Checkout Order Intent Logging (server computes prices from catalog)
  app.post('/api/orders', (req, res) => {
    const store = loadStore();
    const items = buildSaleItemsFromIds(req.body?.productIds, store.products);
    if (!items) {
      res.status(400).json({error: 'Seleção de obras inválida para o pedido.'});
      return;
    }

    const rawName = typeof req.body?.customerName === 'string' ? req.body.customerName.trim() : '';
    const cliente = rawName ? rawName.slice(0, 100) : 'Visitante via WhatsApp';
    const total = Math.round(items.reduce((acc, item) => acc + item.preco, 0) * 100) / 100;

    const order: SaleRecord = {
      id: `ped-${crypto.randomBytes(3).toString('hex')}`,
      cliente,
      itens: items,
      total,
      canal: 'WhatsApp',
      status: 'pendente',
      criadoEm: new Date().toISOString(),
    };

    store.sales.unshift(order);
    saveStore(store);
    res.status(201).json({orderId: order.id});
  });

  // ============================
  // Admin Authentication API
  // ============================
  app.get('/api/auth/status', (req, res) => {
    const store = loadStore();
    const envPasscode = getEnvPasscode();
    const authMode = envPasscode
      ? 'env'
      : store.adminCredentialHash
        ? 'claimed'
        : 'unclaimed';

    const token = extractBearerToken(req);
    const authenticated = Boolean(token && verifySessionToken(token));

    res.json({authMode, authenticated});
  });

  app.post('/api/auth/setup', (req, res) => {
    const envPasscode = getEnvPasscode();
    const store = loadStore();

    if (envPasscode || store.adminCredentialHash) {
      res.status(409).json({error: 'A senha administrativa já foi configurada.'});
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 128) {
      res.status(400).json({error: 'A senha deve ter entre 6 e 128 caracteres.'});
      return;
    }

    store.adminCredentialHash = hashPasscode(passcode);
    saveStore(store);

    const session = signSessionToken();
    res.status(201).json(session);
  });

  app.post('/api/auth/login', (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({error: 'Informe a senha administrativa.'});
      return;
    }

    const envPasscode = getEnvPasscode();
    const store = loadStore();

    if (envPasscode) {
      if (!constantTimeCompareStrings(passcode, envPasscode)) {
        res.status(401).json({error: 'Senha incorreta.'});
        return;
      }
      res.json(signSessionToken());
      return;
    }

    if (!store.adminCredentialHash) {
      res.status(400).json({error: 'Defina a senha administrativa inicial primeiro.'});
      return;
    }

    if (!verifyPasscodeHash(passcode, store.adminCredentialHash)) {
      res.status(401).json({error: 'Senha incorreta.'});
      return;
    }

    res.json(signSessionToken());
  });

  // ============================
  // Protected Admin ERP Overview, Sales & Finance API
  // ============================
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const store = loadStore();
    res.json({
      products: store.products,
      sales: store.sales,
      expenses: store.expenses,
      settings: store.settings,
      visitCount: store.visitCount,
      dailyVisits: store.dailyVisits,
      lastVisitAt: store.lastVisitAt,
    });
  });

  app.patch('/api/admin/settings', requireAdmin, (req, res) => {
    const store = loadStore();
    if (typeof req.body?.hideSoldInStorefront === 'boolean') {
      store.settings.hideSoldInStorefront = req.body.hideSoldInStorefront;
    }
    saveStore(store);
    res.json({
      settings: store.settings,
      publicProducts: getPublicProducts(store.products, store.settings.hideSoldInStorefront),
    });
  });

  app.post('/api/admin/sales', requireAdmin, (req, res) => {
    const store = loadStore();
    const cliente = typeof req.body?.cliente === 'string' ? req.body.cliente.trim() : '';
    if (!cliente || cliente.length > 120) {
      res.status(400).json({error: 'Informe o nome do cliente (até 120 caracteres).'});
      return;
    }

    const canal = req.body?.canal as SaleChannel;
    if (canal !== 'WhatsApp' && canal !== 'Ateliê Presencial' && canal !== 'Instagram') {
      res.status(400).json({error: 'Canal de venda inválido.'});
      return;
    }

    const status = req.body?.status as SaleStatus;
    if (status !== 'concluida' && status !== 'pendente') {
      res.status(400).json({error: 'Status de venda inválido.'});
      return;
    }

    const items = buildSaleItemsFromIds(req.body?.productIds, store.products);
    if (!items) {
      res.status(400).json({error: 'Selecione ao menos uma obra válida do acervo.'});
      return;
    }

    const total = Math.round(items.reduce((acc, item) => acc + item.preco, 0) * 100) / 100;
    const sale: SaleRecord = {
      id: `venda-${crypto.randomBytes(3).toString('hex')}`,
      cliente,
      itens: items,
      total,
      canal,
      status,
      criadoEm: new Date().toISOString(),
    };

    store.sales.unshift(sale);

    if (status === 'concluida') {
      const soldSet = new Set(items.map((i) => i.id));
      store.products = store.products.map((p) =>
        soldSet.has(p.id) ? {...p, status: 'vendido'} : p,
      );
    }

    saveStore(store);
    res.status(201).json({
      sale,
      sales: store.sales,
      products: store.products,
      publicProducts: getPublicProducts(store.products, store.settings.hideSoldInStorefront),
    });
  });

  app.patch('/api/admin/sales/:id', requireAdmin, (req, res) => {
    const id = req.params.id;
    const nextStatus = req.body?.status as SaleStatus;
    if (nextStatus !== 'concluida' && nextStatus !== 'pendente') {
      res.status(400).json({error: 'Status inválido.'});
      return;
    }

    const store = loadStore();
    const index = store.sales.findIndex((s) => s.id === id);
    if (index === -1) {
      res.status(404).json({error: 'Registro de venda não encontrado.'});
      return;
    }

    store.sales[index] = {...store.sales[index], status: nextStatus};

    if (nextStatus === 'concluida') {
      const soldSet = new Set(store.sales[index].itens.map((i) => i.id));
      store.products = store.products.map((p) =>
        soldSet.has(p.id) ? {...p, status: 'vendido'} : p,
      );
    }

    saveStore(store);
    res.json({
      sales: store.sales,
      products: store.products,
      publicProducts: getPublicProducts(store.products, store.settings.hideSoldInStorefront),
    });
  });

  app.delete('/api/admin/sales/:id', requireAdmin, (req, res) => {
    const id = req.params.id;
    const store = loadStore();
    const nextSales = store.sales.filter((s) => s.id !== id);
    if (nextSales.length === store.sales.length) {
      res.status(404).json({error: 'Registro de venda não encontrado.'});
      return;
    }
    store.sales = nextSales;
    saveStore(store);
    res.json({sales: store.sales});
  });

  // ============================
  // Protected Admin Financial Cash Flow API
  // ============================
  app.post('/api/admin/finance', requireAdmin, (req, res) => {
    const tipo = req.body?.tipo as FinancialEntryType;
    const titulo = typeof req.body?.titulo === 'string' ? req.body.titulo.trim() : '';
    const categoria = typeof req.body?.categoria === 'string' ? req.body.categoria.trim() : '';
    const observacao =
      typeof req.body?.observacao === 'string' ? req.body.observacao.trim().slice(0, 300) : '';
    const valor = Number(req.body?.valor);
    const rawDate = typeof req.body?.data === 'string' ? req.body.data.trim() : '';

    if (tipo !== 'despesa' && tipo !== 'receita') {
      res.status(400).json({error: 'Tipo de lançamento inválido.'});
      return;
    }
    if (!titulo || titulo.length > 140) {
      res.status(400).json({error: 'Informe um título válido com até 140 caracteres.'});
      return;
    }
    if (!categoria || categoria.length > 80) {
      res.status(400).json({error: 'Selecione uma categoria válida.'});
      return;
    }
    if (!Number.isFinite(valor) || valor <= 0 || valor > 10_000_000) {
      res.status(400).json({error: 'Informe um valor válido maior que zero.'});
      return;
    }

    const parsedDate = rawDate ? new Date(rawDate) : new Date();
    const isoDate = Number.isNaN(parsedDate.getTime())
      ? new Date().toISOString()
      : parsedDate.toISOString();

    const entry: FinancialEntry = {
      id: `fin-${crypto.randomBytes(3).toString('hex')}`,
      tipo,
      titulo,
      categoria,
      valor: Math.round(valor * 100) / 100,
      data: isoDate,
      observacao: observacao || undefined,
    };

    const store = loadStore();
    store.expenses.unshift(entry);
    saveStore(store);
    res.status(201).json({entry, expenses: store.expenses});
  });

  app.delete('/api/admin/finance/:id', requireAdmin, (req, res) => {
    const id = req.params.id;
    const store = loadStore();
    const nextExpenses = store.expenses.filter((e) => e.id !== id);
    if (nextExpenses.length === store.expenses.length) {
      res.status(404).json({error: 'Lançamento financeiro não encontrado.'});
      return;
    }
    store.expenses = nextExpenses;
    saveStore(store);
    res.json({expenses: store.expenses});
  });

  // ============================
  // Protected Admin Products CRUD & Quick Actions
  // ============================
  app.patch('/api/admin/products/:id/quick', requireAdmin, (req, res) => {
    const id = req.params.id;
    const store = loadStore();
    const index = store.products.findIndex((item) => item.id === id);
    if (index === -1) {
      res.status(404).json({error: 'Obra não encontrada.'});
      return;
    }

    const current = store.products[index];
    const nextProduct: Product = {...current};

    if ('preco' in (req.body ?? {})) {
      const nextPrice = Number(req.body.preco);
      if (!Number.isFinite(nextPrice) || nextPrice <= 0 || nextPrice > 10_000_000) {
        res.status(400).json({error: 'Preço inválido.'});
        return;
      }
      nextProduct.preco = Math.round(nextPrice * 100) / 100;
    }

    if ('status' in (req.body ?? {})) {
      const nextStatus = req.body.status as BaseProductStatus;
      if (!VALID_STATUSES.includes(nextStatus)) {
        res.status(400).json({error: 'Status inválido.'});
        return;
      }
      nextProduct.status = nextStatus;
    }

    store.products[index] = nextProduct;
    saveStore(store);
    res.json({
      product: nextProduct,
      products: store.products,
      publicProducts: getPublicProducts(store.products, store.settings.hideSoldInStorefront),
    });
  });

  app.put('/api/products/:id', requireAdmin, (req, res) => {
    const id = req.params.id;
    const store = loadStore();
    const index = store.products.findIndex((item) => item.id === id);

    if (index === -1) {
      res.status(404).json({error: 'Obra não encontrada.'});
      return;
    }

    const existing = store.products[index];
    const validation = validateProductPayload((req.body ?? {}) as Record<string, unknown>, existing);
    if (!validation.valid) {
      res.status(400).json({error: validation.error});
      return;
    }

    const updated: Product = {
      ...existing,
      ...validation.data,
      id: existing.id,
    };

    store.products[index] = updated;
    saveStore(store);
    res.json({
      product: updated,
      products: store.products,
      publicProducts: getPublicProducts(store.products, store.settings.hideSoldInStorefront),
    });
  });

  app.post('/api/products', requireAdmin, (req, res) => {
    const validation = validateProductPayload((req.body ?? {}) as Record<string, unknown>);
    if (!validation.valid) {
      res.status(400).json({error: validation.error});
      return;
    }

    const prefix = validation.data.categoria === 'pintura' ? 'oleo' : 'caixa';
    const newId = `${prefix}-${crypto.randomBytes(3).toString('hex')}`;
    const created: Product = {
      id: newId,
      ...validation.data,
    };

    const store = loadStore();
    store.products.unshift(created);
    saveStore(store);
    res.status(201).json({
      product: created,
      products: store.products,
      publicProducts: getPublicProducts(store.products, store.settings.hideSoldInStorefront),
    });
  });

  app.delete('/api/products/:id', requireAdmin, (req, res) => {
    const id = req.params.id;
    const store = loadStore();
    const nextProducts = store.products.filter((item) => item.id !== id);
    if (nextProducts.length === store.products.length) {
      res.status(404).json({error: 'Obra não encontrada.'});
      return;
    }

    store.products = nextProducts;
    saveStore(store);
    res.json({
      products: store.products,
      publicProducts: getPublicProducts(store.products, store.settings.hideSoldInStorefront),
    });
  });

  // ============================
  // Vite / Static Frontend Serving
  // ============================
  if (!IS_PRODUCTION) {
    const {createServer} = await import('vite');
    const vite = await createServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Ateliê Alex server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Ateliê Alex server:', err);
  process.exit(1);
});
