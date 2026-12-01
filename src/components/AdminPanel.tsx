import {useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent} from 'react';
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  BarChart3,
  Camera,
  CheckCircle2,
  Clock,
  DollarSign,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  Package,
  Palette,
  Pencil,
  Plus,
  Search,
  Tag,
  Trash2,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import {
  formatCurrencyBRL,
  type BaseProductStatus,
  type Product,
  type ProductCategory,
  type StoreSettings,
} from '../data/products';

type AuthMode = 'loading' | 'unclaimed' | 'claimed' | 'env';
type AdminWorkspaceTab = 'dashboard' | 'produtos' | 'financeiro';
type SaleChannel = 'WhatsApp' | 'Ateliê Presencial' | 'Instagram';
type SaleStatus = 'concluida' | 'pendente';
type FinancialEntryType = 'despesa' | 'receita';
type ProductFilterChip = 'todos' | 'disponivel' | 'vendido' | 'sob_encomenda' | 'rascunho';

interface SaleItem {
  id: string;
  nome: string;
  categoria: ProductCategory;
  preco: number;
}

interface SaleRecord {
  id: string;
  cliente: string;
  itens: SaleItem[];
  total: number;
  canal: SaleChannel;
  status: SaleStatus;
  criadoEm: string;
}

interface FinancialEntry {
  id: string;
  tipo: FinancialEntryType;
  titulo: string;
  categoria: string;
  valor: number;
  data: string;
  observacao?: string;
}

interface AdminPanelProps {
  publicProducts: Product[];
  visitCount: number;
  adminToken: string | null;
  onTokenChange: (token: string | null) => void;
  onPublicProductsUpdated: (products: Product[], settings?: StoreSettings) => void;
  onBackToStore: () => void;
}

interface ProductFormState {
  nome: string;
  categoria: ProductCategory;
  preco: string;
  custo: string;
  status: BaseProductStatus;
  tecnica: string;
  dimensoes: string;
  materiais: string;
  descricao: string;
  fotos: string[];
  imageUrlInput: string;
  alt: string;
}

const EMPTY_FORM: ProductFormState = {
  nome: '',
  categoria: 'pintura',
  preco: '',
  custo: '',
  status: 'disponivel',
  tecnica: '',
  dimensoes: '',
  materiais: '',
  descricao: '',
  fotos: [],
  imageUrlInput: '',
  alt: '',
};

const EXPENSE_CATEGORIES = [
  'Tintas e Pigmentos',
  'Madeira e Molduras',
  'Vernizes e Ouro',
  'Embalagem e Envio',
  'Marketing',
  'Encomenda / Outros',
];

function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function getStatusLabel(status: BaseProductStatus): string {
  switch (status) {
    case 'disponivel':
      return 'Disponível';
    case 'sob_encomenda':
      return 'Sob Encomenda';
    case 'vendido':
      return 'Vendido';
    case 'rascunho':
      return 'Rascunho';
  }
}

function getStatusBadgeClass(status: BaseProductStatus): string {
  switch (status) {
    case 'disponivel':
      return 'border-[#96a65a]/70 bg-[#2d3816] text-[#dce6b3]';
    case 'sob_encomenda':
      return 'border-[#d4af37]/75 bg-[#4a3216] text-[#f5e6a8]';
    case 'vendido':
      return 'border-[#9b3b42]/75 bg-[#4b161b] text-[#f3d2d4]';
    case 'rascunho':
      return 'border-[#cbbca0]/40 bg-[#2b1a10] text-[#cbbca0]';
  }
}

/**
 * Compresses mobile camera/gallery image selections into compact JPEG data URLs
 */
async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Falha ao ler arquivo'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Imagem inválida'));
      img.onload = () => {
        const maxDim = 900;
        let {width, height} = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas indisponível'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function AdminPanel({
  publicProducts,
  visitCount,
  adminToken,
  onTokenChange,
  onPublicProductsUpdated,
  onBackToStore,
}: AdminPanelProps) {
  const [authMode, setAuthMode] = useState<AuthMode>('loading');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminWorkspaceTab>('dashboard');

  // Login / Setup states
  const [adminEmail, setAdminEmail] = useState('alex@ateliealex.com.br');
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Full Admin ERP State
  const [adminProducts, setAdminProducts] = useState<Product[]>(publicProducts);
  const [sales, setSales] = useState<SaleRecord[]>([]);
  const [expenses, setExpenses] = useState<FinancialEntry[]>([]);
  const [settings, setSettings] = useState<StoreSettings>({hideSoldInStorefront: false});
  const [dailyVisits, setDailyVisits] = useState<Record<string, number>>({});
  const [serverVisitCount, setServerVisitCount] = useState<number>(visitCount);
  const [lastVisitAt, setLastVisitAt] = useState<string | null>(null);
  const [overviewLoading, setOverviewLoading] = useState(false);

  // Floating Quick Shortcut Menu (+)
  const [quickMenuOpen, setQuickMenuOpen] = useState(false);

  // Feedback banner
  const [saveBusy, setSaveBusy] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<{type: 'success' | 'error'; text: string} | null>(
    null,
  );

  // Module 2: Products CRUD, Quick Price Modal & Safe Delete Modal
  const [searchQuery, setSearchQuery] = useState('');
  const [productFilterChip, setProductFilterChip] = useState<ProductFilterChip>('todos');
  const [editingId, setEditingId] = useState<string | 'new' | null>(null);
  const [formState, setFormState] = useState<ProductFormState>(EMPTY_FORM);
  const [quickPriceProduct, setQuickPriceProduct] = useState<Product | null>(null);
  const [quickPriceValue, setQuickPriceValue] = useState('');
  const [deleteTargetProduct, setDeleteTargetProduct] = useState<Product | null>(null);

  // Module 3: Finance & Sales forms
  const [cashFilter, setCashFilter] = useState<'todos' | 'entradas' | 'saidas'>('todos');
  const [showFinanceForm, setShowFinanceForm] = useState(false);
  const [finType, setFinType] = useState<FinancialEntryType>('despesa');
  const [finTitle, setFinTitle] = useState('');
  const [finCategory, setFinCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [finValue, setFinValue] = useState('');
  const [finDate, setFinDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [finNotes, setFinNotes] = useState('');

  const [showNewSaleForm, setShowNewSaleForm] = useState(false);
  const [saleCustomer, setSaleCustomer] = useState('');
  const [saleChannel, setSaleChannel] = useState<SaleChannel>('WhatsApp');
  const [saleStatus, setSaleStatus] = useState<SaleStatus>('concluida');
  const [saleSelectedIds, setSaleSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    setServerVisitCount((prev) => Math.max(prev, visitCount));
  }, [visitCount]);

  const loadAdminOverview = useCallback(
    async (token: string) => {
      setOverviewLoading(true);
      try {
        const res = await fetch('/api/admin/overview', {
          headers: {Authorization: `Bearer ${token}`},
        });
        if (res.status === 401) {
          onTokenChange(null);
          setIsAuthenticated(false);
          return;
        }
        if (res.ok) {
          const data = (await res.json()) as {
            products?: Product[];
            sales?: SaleRecord[];
            expenses?: FinancialEntry[];
            settings?: StoreSettings;
            visitCount?: number;
            dailyVisits?: Record<string, number>;
            lastVisitAt?: string | null;
          };
          if (Array.isArray(data.products)) setAdminProducts(data.products);
          if (Array.isArray(data.sales)) setSales(data.sales);
          if (Array.isArray(data.expenses)) setExpenses(data.expenses);
          if (data.settings) setSettings(data.settings);
          if (typeof data.visitCount === 'number') setServerVisitCount(data.visitCount);
          if (data.dailyVisits) setDailyVisits(data.dailyVisits);
          if ('lastVisitAt' in data) setLastVisitAt(data.lastVisitAt ?? null);
        }
      } catch {
        // Ignore transient errors
      } finally {
        setOverviewLoading(false);
      }
    },
    [onTokenChange],
  );

  useEffect(() => {
    let active = true;

    async function checkAuthStatus() {
      try {
        const headers: Record<string, string> = {};
        if (adminToken) {
          headers.Authorization = `Bearer ${adminToken}`;
        }
        const res = await fetch('/api/auth/status', {headers});
        const data = (await res.json()) as {
          authMode: 'unclaimed' | 'claimed' | 'env';
          authenticated: boolean;
        };
        if (!active) return;
        setAuthMode(data.authMode);
        setIsAuthenticated(data.authenticated);
        if (data.authenticated && adminToken) {
          void loadAdminOverview(adminToken);
        } else if (!data.authenticated && adminToken) {
          onTokenChange(null);
        }
      } catch {
        if (!active) return;
        setAuthMode('claimed');
        setIsAuthenticated(false);
      }
    }

    void checkAuthStatus();
    return () => {
      active = false;
    };
  }, [adminToken, loadAdminOverview, onTokenChange]);

  const handleSetupSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthError('');
    if (passcode.trim().length < 6) {
      setAuthError('A senha deve conter pelo menos 6 caracteres.');
      return;
    }
    if (passcode.trim() !== confirmPasscode.trim()) {
      setAuthError('As senhas digitadas não coincidem.');
      return;
    }

    setAuthBusy(true);
    try {
      const res = await fetch('/api/auth/setup', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({passcode: passcode.trim()}),
      });
      const data = (await res.json()) as {token?: string; error?: string};
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Não foi possível configurar a senha.');
        return;
      }
      onTokenChange(data.token);
      setIsAuthenticated(true);
      setAuthMode('claimed');
      setPasscode('');
      setConfirmPasscode('');
      void loadAdminOverview(data.token);
    } catch {
      setAuthError('Erro de conexão ao salvar a senha.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLoginSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthError('');
    if (!passcode.trim()) {
      setAuthError('Digite a senha administrativa.');
      return;
    }

    setAuthBusy(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({passcode: passcode.trim()}),
      });
      const data = (await res.json()) as {token?: string; error?: string};
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Senha incorreta.');
        return;
      }
      onTokenChange(data.token);
      setIsAuthenticated(true);
      setPasscode('');
      void loadAdminOverview(data.token);
    } catch {
      setAuthError('Erro de conexão ao autenticar.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = () => {
    onTokenChange(null);
    setIsAuthenticated(false);
    setEditingId(null);
    setSaveFeedback(null);
  };

  // Toggle Storefront Setting (Hide Sold)
  const handleToggleHideSold = async () => {
    if (!adminToken) return;
    const nextValue = !settings.hideSoldInStorefront;
    setSaveBusy(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({hideSoldInStorefront: nextValue}),
      });
      const data = (await res.json()) as {
        settings?: StoreSettings;
        publicProducts?: Product[];
      };
      if (res.ok && data.settings) {
        setSettings(data.settings);
        if (data.publicProducts) {
          onPublicProductsUpdated(data.publicProducts, data.settings);
        }
        setSaveFeedback({
          type: 'success',
          text: nextValue
            ? 'Obras vendidas agora ficam ocultas automaticamente na vitrine.'
            : 'Obras vendidas agora são exibidas na vitrine com selo Vendido.',
        });
      }
    } finally {
      setSaveBusy(false);
    }
  };

  // Quick Status Change directly from product row
  const handleQuickStatusChange = async (productId: string, nextStatus: BaseProductStatus) => {
    if (!adminToken) return;
    setSaveBusy(true);
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(productId)}/quick`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({status: nextStatus}),
      });
      const data = (await res.json()) as {
        products?: Product[];
        publicProducts?: Product[];
        error?: string;
      };
      if (res.status === 401) {
        handleLogout();
        return;
      }
      if (res.ok && data.products) {
        setAdminProducts(data.products);
        if (data.publicProducts) onPublicProductsUpdated(data.publicProducts);
        setSaveFeedback({
          type: 'success',
          text: `Status atualizado para "${getStatusLabel(nextStatus)}" na vitrine.`,
        });
      } else {
        setSaveFeedback({type: 'error', text: data.error || 'Erro ao alterar status.'});
      }
    } finally {
      setSaveBusy(false);
    }
  };

  // Quick Price Modal Save
  const handleSaveQuickPrice = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!adminToken || !quickPriceProduct) return;
    const numericPrice = Number(quickPriceValue.replace(',', '.'));
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setSaveFeedback({type: 'error', text: 'Informe um novo preço válido maior que zero.'});
      return;
    }

    setSaveBusy(true);
    try {
      const res = await fetch(
        `/api/admin/products/${encodeURIComponent(quickPriceProduct.id)}/quick`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({preco: numericPrice}),
        },
      );
      const data = (await res.json()) as {
        products?: Product[];
        publicProducts?: Product[];
        error?: string;
      };
      if (res.status === 401) {
        handleLogout();
        return;
      }
      if (res.ok && data.products) {
        setAdminProducts(data.products);
        if (data.publicProducts) onPublicProductsUpdated(data.publicProducts);
        setQuickPriceProduct(null);
        setSaveFeedback({
          type: 'success',
          text: `Preço atualizado para ${formatCurrencyBRL(numericPrice)}.`,
        });
      } else {
        setSaveFeedback({type: 'error', text: data.error || 'Erro ao atualizar preço.'});
      }
    } finally {
      setSaveBusy(false);
    }
  };

  // Full Product Form Helpers
  const openEditProduct = (product: Product) => {
    setSaveFeedback(null);
    setEditingId(product.id);
    const existingPhotos =
      product.fotos && product.fotos.length > 0
        ? product.fotos
        : product.imagem
          ? [product.imagem]
          : [];
    setFormState({
      nome: product.nome,
      categoria: product.categoria,
      preco: String(product.preco),
      custo: product.custo !== undefined ? String(product.custo) : '',
      status: product.status,
      tecnica: product.tecnica,
      dimensoes: product.dimensoes,
      materiais: product.materiais,
      descricao: product.descricao,
      fotos: existingPhotos,
      imageUrlInput: '',
      alt: product.alt,
    });
    setActiveTab('produtos');
  };

  const openNewProduct = () => {
    setSaveFeedback(null);
    setEditingId('new');
    setFormState(EMPTY_FORM);
    setActiveTab('produtos');
    setQuickMenuOpen(false);
  };

  const handlePhotoFilesUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const remainingSlots = Math.max(0, 6 - formState.fotos.length);
    const selected = Array.from(files).slice(0, remainingSlots);
    const compressed: string[] = [];

    for (const file of selected) {
      try {
        const dataUrl = await compressImageFile(file);
        compressed.push(dataUrl);
      } catch {
        // Skip invalid file
      }
    }

    if (compressed.length > 0) {
      setFormState((prev) => ({
        ...prev,
        fotos: [...prev.fotos, ...compressed].slice(0, 6),
      }));
    }
    e.target.value = '';
  };

  const handleAddPhotoUrl = () => {
    const url = formState.imageUrlInput.trim();
    if (!url) return;
    setFormState((prev) => ({
      ...prev,
      fotos: [...prev.fotos, url].slice(0, 6),
      imageUrlInput: '',
    }));
  };

  const handleSaveProduct = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!adminToken || !editingId) return;

    const numericPrice = Number(formState.preco.replace(',', '.'));
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setSaveFeedback({type: 'error', text: 'Informe um preço de venda válido maior que zero.'});
      return;
    }

    let numericCost: number | undefined;
    if (formState.custo.trim() !== '') {
      const parsedCost = Number(formState.custo.replace(',', '.'));
      if (!Number.isFinite(parsedCost) || parsedCost < 0) {
        setSaveFeedback({type: 'error', text: 'Informe um custo válido (zero ou positivo).'});
        return;
      }
      numericCost = parsedCost;
    }

    setSaveBusy(true);
    setSaveFeedback(null);

    const payload = {
      nome: formState.nome.trim(),
      categoria: formState.categoria,
      preco: numericPrice,
      custo: numericCost,
      status: formState.status,
      tecnica: formState.tecnica.trim(),
      dimensoes: formState.dimensoes.trim(),
      materiais: formState.materiais.trim(),
      descricao: formState.descricao.trim(),
      imagem: formState.fotos[0] ?? '',
      fotos: formState.fotos,
      alt: formState.alt.trim(),
    };

    try {
      const isNew = editingId === 'new';
      const url = isNew ? '/api/products' : `/api/products/${encodeURIComponent(editingId)}`;
      const method = isNew ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        products?: Product[];
        publicProducts?: Product[];
        error?: string;
      };
      if (res.status === 401) {
        handleLogout();
        setAuthError('Sua sessão expirou. Faça login novamente.');
        return;
      }

      if (!res.ok || !data.products) {
        setSaveFeedback({type: 'error', text: data.error || 'Erro ao salvar a obra.'});
        return;
      }

      setAdminProducts(data.products);
      if (data.publicProducts) onPublicProductsUpdated(data.publicProducts);
      setEditingId(null);
      setSaveFeedback({
        type: 'success',
        text: isNew
          ? 'Nova obra cadastrada e sincronizada com a vitrine.'
          : 'Alterações salvas e publicadas.',
      });
    } catch {
      setSaveFeedback({type: 'error', text: 'Falha de comunicação com o servidor.'});
    } finally {
      setSaveBusy(false);
    }
  };

  // Safe Delete Modal Actions
  const handleConfirmPermanentDelete = async () => {
    if (!adminToken || !deleteTargetProduct) return;
    setSaveBusy(true);
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(deleteTargetProduct.id)}`, {
        method: 'DELETE',
        headers: {Authorization: `Bearer ${adminToken}`},
      });
      const data = (await res.json()) as {
        products?: Product[];
        publicProducts?: Product[];
        error?: string;
      };
      if (res.status === 401) {
        handleLogout();
        return;
      }
      if (!res.ok || !data.products) {
        setSaveFeedback({type: 'error', text: data.error || 'Não foi possível excluir.'});
        return;
      }
      setAdminProducts(data.products);
      if (data.publicProducts) onPublicProductsUpdated(data.publicProducts);
      if (editingId === deleteTargetProduct.id) setEditingId(null);
      setDeleteTargetProduct(null);
      setSaveFeedback({type: 'success', text: 'Produto excluído permanentemente.'});
    } finally {
      setSaveBusy(false);
    }
  };

  const handleHideInsteadOfDelete = async () => {
    if (!deleteTargetProduct) return;
    const id = deleteTargetProduct.id;
    setDeleteTargetProduct(null);
    await handleQuickStatusChange(id, 'rascunho');
  };

  // Sales & Financial Handlers
  const handleCreateSale = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!adminToken) return;
    if (!saleCustomer.trim() || saleSelectedIds.length === 0) {
      setSaveFeedback({
        type: 'error',
        text: 'Informe o cliente e selecione ao menos uma obra.',
      });
      return;
    }

    setSaveBusy(true);
    try {
      const res = await fetch('/api/admin/sales', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          cliente: saleCustomer.trim(),
          canal: saleChannel,
          status: saleStatus,
          productIds: saleSelectedIds,
        }),
      });
      const data = (await res.json()) as {
        sales?: SaleRecord[];
        products?: Product[];
        publicProducts?: Product[];
        error?: string;
      };
      if (res.ok && data.sales) {
        setSales(data.sales);
        if (data.products) setAdminProducts(data.products);
        if (data.publicProducts) onPublicProductsUpdated(data.publicProducts);
        setShowNewSaleForm(false);
        setSaleCustomer('');
        setSaleSelectedIds([]);
        setSaveFeedback({
          type: 'success',
          text:
            saleStatus === 'concluida'
              ? 'Venda registrada no fluxo de caixa e obras atualizadas.'
              : 'Pedido pendente registrado.',
        });
      } else {
        setSaveFeedback({type: 'error', text: data.error || 'Erro ao registrar venda.'});
      }
    } finally {
      setSaveBusy(false);
    }
  };

  const handleUpdateSaleStatus = async (saleId: string, nextStatus: SaleStatus) => {
    if (!adminToken) return;
    setSaveBusy(true);
    try {
      const res = await fetch(`/api/admin/sales/${encodeURIComponent(saleId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({status: nextStatus}),
      });
      const data = (await res.json()) as {
        sales?: SaleRecord[];
        products?: Product[];
        publicProducts?: Product[];
      };
      if (res.ok && data.sales) {
        setSales(data.sales);
        if (data.products) setAdminProducts(data.products);
        if (data.publicProducts) onPublicProductsUpdated(data.publicProducts);
        setSaveFeedback({
          type: 'success',
          text:
            nextStatus === 'concluida'
              ? 'Venda confirmada e lançada nas entradas!'
              : 'Pedido reaberto como pendente.',
        });
      }
    } finally {
      setSaveBusy(false);
    }
  };

  const handleCreateFinanceEntry = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!adminToken) return;
    const numericVal = Number(finValue.replace(',', '.'));
    if (!finTitle.trim() || !Number.isFinite(numericVal) || numericVal <= 0) {
      setSaveFeedback({type: 'error', text: 'Preencha título e valor válido.'});
      return;
    }

    setSaveBusy(true);
    try {
      const res = await fetch('/api/admin/finance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          tipo: finType,
          titulo: finTitle.trim(),
          categoria: finCategory,
          valor: numericVal,
          data: finDate,
          observacao: finNotes.trim(),
        }),
      });
      const data = (await res.json()) as {expenses?: FinancialEntry[]; error?: string};
      if (res.ok && data.expenses) {
        setExpenses(data.expenses);
        setShowFinanceForm(false);
        setFinTitle('');
        setFinValue('');
        setFinNotes('');
        setSaveFeedback({
          type: 'success',
          text: finType === 'despesa' ? 'Despesa lançada no fluxo de caixa.' : 'Receita lançada.',
        });
      } else {
        setSaveFeedback({type: 'error', text: data.error || 'Erro ao salvar lançamento.'});
      }
    } finally {
      setSaveBusy(false);
    }
  };

  const handleDeleteFinanceEntry = async (entryId: string) => {
    if (!adminToken) return;
    setSaveBusy(true);
    try {
      const res = await fetch(`/api/admin/finance/${encodeURIComponent(entryId)}`, {
        method: 'DELETE',
        headers: {Authorization: `Bearer ${adminToken}`},
      });
      const data = (await res.json()) as {expenses?: FinancialEntry[]};
      if (res.ok && data.expenses) {
        setExpenses(data.expenses);
        setSaveFeedback({type: 'success', text: 'Lançamento financeiro removido.'});
      }
    } finally {
      setSaveBusy(false);
    }
  };

  // Computed ERP Metrics
  const erpMetrics = useMemo(() => {
    const now = new Date();
    const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    const concludedSales = sales.filter((s) => s.status === 'concluida');
    const pendingSales = sales.filter((s) => s.status === 'pendente');

    const salesRevenueTotal = concludedSales.reduce((sum, s) => sum + s.total, 0);
    const salesRevenueMonth = concludedSales
      .filter((s) => s.criadoEm.startsWith(currentMonthKey))
      .reduce((sum, s) => sum + s.total, 0);

    const extraIncomeTotal = expenses
      .filter((e) => e.tipo === 'receita')
      .reduce((sum, e) => sum + e.valor, 0);
    const extraIncomeMonth = expenses
      .filter((e) => e.tipo === 'receita' && e.data.startsWith(currentMonthKey))
      .reduce((sum, e) => sum + e.valor, 0);

    const totalExpenses = expenses
      .filter((e) => e.tipo === 'despesa')
      .reduce((sum, e) => sum + e.valor, 0);

    const totalInflow = salesRevenueTotal + extraIncomeTotal;
    const monthRevenue = salesRevenueMonth + extraIncomeMonth;
    const netProfit = totalInflow - totalExpenses;

    const activeCatalogCount = adminProducts.filter(
      (p) => p.status === 'disponivel' || p.status === 'sob_encomenda',
    ).length;

    return {
      monthRevenue,
      totalInflow,
      totalExpenses,
      netProfit,
      concludedCount: concludedSales.length,
      pendingCount: pendingSales.length,
      pendingValue: pendingSales.reduce((sum, s) => sum + s.total, 0),
      activeCatalogCount,
    };
  }, [sales, expenses, adminProducts]);

  // Unified Cash Flow Ledger (Automatic Sales Inflows + Manual Entries)
  const cashFlowLedger = useMemo(() => {
    const autoEntries = sales
      .filter((s) => s.status === 'concluida')
      .map((s) => ({
        id: s.id,
        kind: 'entrada' as const,
        source: 'automática' as const,
        titulo: `Venda · ${s.cliente}`,
        subtitulo: s.itens.map((i) => i.nome).join(', '),
        categoria: s.canal,
        valor: s.total,
        data: s.criadoEm,
      }));

    const manualEntries = expenses.map((e) => ({
      id: e.id,
      kind: e.tipo === 'receita' ? ('entrada' as const) : ('saida' as const),
      source: 'manual' as const,
      titulo: e.titulo,
      subtitulo: e.observacao || e.categoria,
      categoria: e.categoria,
      valor: e.valor,
      data: e.data,
    }));

    return [...autoEntries, ...manualEntries]
      .filter((row) => {
        if (cashFilter === 'entradas') return row.kind === 'entrada';
        if (cashFilter === 'saidas') return row.kind === 'saida';
        return true;
      })
      .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());
  }, [sales, expenses, cashFilter]);

  const last7DaysVisits = useMemo(() => {
    const days: {key: string; label: string; count: number}[] = [];
    const now = new Date();
    for (let offset = 6; offset >= 0; offset -= 1) {
      const d = new Date(now);
      d.setDate(now.getDate() - offset);
      const key = d.toISOString().slice(0, 10);
      const label = new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: '2-digit',
      }).format(d);
      days.push({key, label, count: dailyVisits[key] ?? 0});
    }
    return days;
  }, [dailyVisits]);

  const todayVisitsCount = last7DaysVisits[last7DaysVisits.length - 1]?.count ?? 0;
  const maxDailyVisits = Math.max(1, ...last7DaysVisits.map((d) => d.count));

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return adminProducts.filter((item) => {
      const matchesChip = productFilterChip === 'todos' || item.status === productFilterChip;
      const matchesSearch =
        !q ||
        item.nome.toLowerCase().includes(q) ||
        item.categoria.toLowerCase().includes(q) ||
        item.tecnica.toLowerCase().includes(q);
      return matchesChip && matchesSearch;
    });
  }, [adminProducts, productFilterChip, searchQuery]);

  const availableForSale = useMemo(
    () =>
      adminProducts.filter((p) => p.status === 'disponivel' || p.status === 'sob_encomenda'),
    [adminProducts],
  );

  // Margin preview inside product editor
  const editorMarginPreview = useMemo(() => {
    const p = Number(formState.preco.replace(',', '.'));
    const c = Number(formState.custo.replace(',', '.'));
    if (!Number.isFinite(p) || p <= 0 || !Number.isFinite(c) || c < 0 || formState.custo === '') {
      return null;
    }
    const profit = p - c;
    const pct = Math.round((profit / p) * 100);
    return {profit, pct};
  }, [formState.preco, formState.custo]);

  return (
    <section className="min-h-[calc(100vh-6.25rem)] pt-8 pb-28 md:pb-20 sm:pt-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Compact Top Workspace Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#d4af37]/25 pb-5">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#d4af37]">
              ERP Ateliê Alex · Gestão Móvel
            </p>
            <h1 className="font-serif-display mt-1 text-3xl font-semibold text-[#f3e9d2] sm:text-4xl">
              Painel Administrativo
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-sm border border-[#d4af37]/40 bg-[#352013] px-4 text-xs font-medium text-[#f3e9d2] transition-colors hover:border-[#f5e6a8] hover:bg-[#4c2f1a]"
            >
              <ArrowLeft className="h-4 w-4 text-[#d4af37]" aria-hidden="true" />
              <span>Ver Vitrine</span>
            </button>

            {isAuthenticated && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-sm border border-[#9b3b42]/60 bg-[#3d191c]/70 px-4 text-xs font-medium text-[#f3d2d4] transition-colors hover:bg-[#522125]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Sair</span>
              </button>
            )}
          </div>
        </div>

        {/* Auth Gate */}
        {!isAuthenticated ? (
          <div className="mx-auto mt-10 max-w-md border border-[#d4af37]/30 bg-[#352013]/85 p-6 sm:p-8">
            {authMode === 'loading' ? (
              <p className="py-6 text-center text-sm text-[#cbbca0]">
                Verificando acesso administrativo...
              </p>
            ) : authMode === 'unclaimed' ? (
              <form onSubmit={handleSetupSubmit} className="space-y-4">
                <div className="flex items-center gap-3">
                  <KeyRound className="h-6 w-6 text-[#d4af37]" aria-hidden="true" />
                  <h2 className="font-serif-display text-2xl font-semibold text-[#f3e9d2]">
                    Configurar Acesso Administrativo
                  </h2>
                </div>
                <p className="text-sm leading-relaxed text-[#cbbca0]">
                  Defina sua senha administrativa inicial para desbloquear o Dashboard, Gestão de
                  Produtos e Fluxo de Caixa.
                </p>

                {authError && (
                  <p
                    role="alert"
                    className="border border-[#9b3b42]/70 bg-[#4b161b]/75 px-3.5 py-2.5 text-xs text-[#f3d2d4]"
                  >
                    {authError}
                  </p>
                )}

                <div>
                  <label
                    htmlFor="admin-email-setup"
                    className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
                  >
                    E-mail do Administrador
                  </label>
                  <input
                    id="admin-email-setup"
                    type="email"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="mt-1.5 h-12 w-full rounded-sm border border-[#d4af37]/35 bg-[#24150c] px-3.5 text-sm text-[#f3e9d2] focus:border-[#d4af37] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-setup-pass"
                    className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
                  >
                    Nova senha (mínimo 6 caracteres)
                  </label>
                  <input
                    id="admin-setup-pass"
                    type="password"
                    required
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    className="mt-1.5 h-12 w-full rounded-sm border border-[#d4af37]/35 bg-[#24150c] px-3.5 text-sm text-[#f3e9d2] focus:border-[#d4af37] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-setup-confirm"
                    className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
                  >
                    Confirmar senha
                  </label>
                  <input
                    id="admin-setup-confirm"
                    type="password"
                    required
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    className="mt-1.5 h-12 w-full rounded-sm border border-[#d4af37]/35 bg-[#24150c] px-3.5 text-sm text-[#f3e9d2] focus:border-[#d4af37] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authBusy}
                  className="btn-gold inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-sm text-sm font-semibold disabled:opacity-60"
                >
                  {authBusy ? 'Salvando...' : 'Ativar Painel ERP'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="flex items-center gap-3">
                  <Lock className="h-6 w-6 text-[#d4af37]" aria-hidden="true" />
                  <h2 className="font-serif-display text-2xl font-semibold text-[#f3e9d2]">
                    Acesso Restrito · Ateliê Alex
                  </h2>
                </div>
                <p className="text-sm leading-relaxed text-[#cbbca0]">
                  Autentique-se para gerenciar catálogo, preços, pedidos e fluxo de caixa.
                </p>

                {authError && (
                  <p
                    role="alert"
                    className="border border-[#9b3b42]/70 bg-[#4b161b]/75 px-3.5 py-2.5 text-xs text-[#f3d2d4]"
                  >
                    {authError}
                  </p>
                )}

                <div>
                  <label
                    htmlFor="admin-email-login"
                    className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
                  >
                    E-mail
                  </label>
                  <input
                    id="admin-email-login"
                    type="email"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="mt-1.5 h-12 w-full rounded-sm border border-[#d4af37]/35 bg-[#24150c] px-3.5 text-sm text-[#f3e9d2] focus:border-[#d4af37] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-login-pass"
                    className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
                  >
                    Senha administrativa
                  </label>
                  <input
                    id="admin-login-pass"
                    type="password"
                    required
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="Digite sua senha"
                    className="mt-1.5 h-12 w-full rounded-sm border border-[#d4af37]/35 bg-[#24150c] px-3.5 text-sm text-[#f3e9d2] focus:border-[#d4af37] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authBusy}
                  className="btn-gold inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-sm text-sm font-semibold disabled:opacity-60"
                >
                  {authBusy ? 'Entrando...' : 'Entrar no Painel'}
                </button>
              </form>
            )}
          </div>
        ) : (
          /* ============================================================= */
          /* AUTHENTICATED MOBILE-FIRST ERP WORKSPACE                      */
          /* ============================================================= */
          <div className="mt-6 space-y-6">
            {/* Desktop 3-Tab Switcher (Hidden on mobile where Fixed Bottom Nav is active) */}
            <div className="hidden items-center justify-between gap-4 md:flex">
              <div
                role="tablist"
                aria-label="Módulos do Painel Administrativo"
                className="inline-flex border border-[#d4af37]/30 bg-[#24150c] p-1"
              >
                {(
                  [
                    {id: 'dashboard', label: 'Dashboard', icon: BarChart3},
                    {id: 'produtos', label: `Produtos (${adminProducts.length})`, icon: Package},
                    {id: 'financeiro', label: 'Financeiro', icon: Wallet},
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap px-5 text-xs font-semibold tracking-wide transition-colors ${
                        active
                          ? 'bg-[#5a3a22] text-[#f5e6a8]'
                          : 'text-[#cbbca0] hover:text-[#f3e9d2]'
                      }`}
                    >
                      <Icon className="h-4 w-4 text-[#d4af37]" aria-hidden="true" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {overviewLoading && <span className="text-xs text-[#cbbca0]">Sincronizando...</span>}
            </div>

            {saveFeedback && (
              <div
                role="status"
                className={`flex items-center justify-between gap-3 border px-4 py-3 text-sm ${
                  saveFeedback.type === 'success'
                    ? 'border-[#96a65a]/65 bg-[#333c1b]/85 text-[#dce6b3]'
                    : 'border-[#9b3b42]/70 bg-[#4b161b]/85 text-[#f3d2d4]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{saveFeedback.text}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSaveFeedback(null)}
                  aria-label="Fechar aviso"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center opacity-80 hover:opacity-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* ===================================================== */}
            {/* MÓDULO 1: DASHBOARD GERENCIAL (VISÃO RÁPIDA)          */}
            {/* ===================================================== */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                {/* 4 KPI Summary Cards */}
                <div className="grid grid-cols-2 divide-x divide-y divide-[#d4af37]/20 border border-[#d4af37]/25 bg-[#352013]/75 lg:grid-cols-4 lg:divide-y-0">
                  <div className="p-4 sm:p-5">
                    <p className="flex items-center gap-1.5 text-[11px] tracking-wider uppercase text-[#cbbca0]">
                      <DollarSign className="h-3.5 w-3.5 text-[#d4af37]" aria-hidden="true" />
                      <span>Faturamento do Mês</span>
                    </p>
                    <p className="font-serif-display tabular-nums mt-2 text-2xl font-semibold text-[#f5e6a8] sm:text-3xl">
                      {formatCurrencyBRL(erpMetrics.monthRevenue)}
                    </p>
                    <p className="tabular-nums mt-1 text-xs text-[#cbbca0]">
                      Acumulado: {formatCurrencyBRL(erpMetrics.totalInflow)}
                    </p>
                  </div>

                  <div className="p-4 sm:p-5">
                    <p className="flex items-center gap-1.5 text-[11px] tracking-wider uppercase text-[#cbbca0]">
                      <TrendingUp className="h-3.5 w-3.5 text-[#d4af37]" aria-hidden="true" />
                      <span>Lucro Líquido Estimado</span>
                    </p>
                    <p
                      className={`font-serif-display tabular-nums mt-2 text-2xl font-semibold sm:text-3xl ${
                        erpMetrics.netProfit >= 0 ? 'text-[#dce6b3]' : 'text-[#f3d2d4]'
                      }`}
                    >
                      {formatCurrencyBRL(erpMetrics.netProfit)}
                    </p>
                    <p className="tabular-nums mt-1 text-xs text-[#cbbca0]">
                      Despesas: {formatCurrencyBRL(erpMetrics.totalExpenses)}
                    </p>
                  </div>

                  <div className="p-4 sm:p-5">
                    <p className="flex items-center gap-1.5 text-[11px] tracking-wider uppercase text-[#cbbca0]">
                      <Clock className="h-3.5 w-3.5 text-[#d4af37]" aria-hidden="true" />
                      <span>Pedidos (Concl. / Pend.)</span>
                    </p>
                    <p className="font-serif-display tabular-nums mt-2 text-2xl font-semibold text-[#f3e9d2] sm:text-3xl">
                      {erpMetrics.concludedCount}{' '}
                      <span className="text-lg text-[#cbbca0]">/ {erpMetrics.pendingCount}</span>
                    </p>
                    <p className="tabular-nums mt-1 text-xs text-[#f5e6a8]">
                      Em aberto: {formatCurrencyBRL(erpMetrics.pendingValue)}
                    </p>
                  </div>

                  <div className="p-4 sm:p-5">
                    <p className="flex items-center gap-1.5 text-[11px] tracking-wider uppercase text-[#cbbca0]">
                      <Package className="h-3.5 w-3.5 text-[#d4af37]" aria-hidden="true" />
                      <span>Produtos Ativos</span>
                    </p>
                    <p className="font-serif-display tabular-nums mt-2 text-2xl font-semibold text-[#f5e6a8] sm:text-3xl">
                      {erpMetrics.activeCatalogCount}
                    </p>
                    <p className="tabular-nums mt-1 text-xs text-[#cbbca0]">
                      Total cadastrado: {adminProducts.length}
                    </p>
                  </div>
                </div>

                {/* Visitors Chart + Pending Orders Quick Actions */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {/* Site Visitors Analytics Card */}
                  <div className="border border-[#d4af37]/25 bg-[#352013]/65 p-5 sm:p-6 lg:col-span-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <p className="flex items-center gap-1.5 text-xs tracking-wider uppercase text-[#d4af37]">
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Contador de Visitantes</span>
                        </p>
                        <h2 className="font-serif-display mt-1 text-2xl font-semibold text-[#f3e9d2]">
                          {serverVisitCount.toLocaleString('pt-BR')} visitas totais
                        </h2>
                      </div>
                      <span className="tabular-nums text-xs font-medium text-[#dce6b3]">
                        Hoje: +{todayVisitsCount.toLocaleString('pt-BR')}
                      </span>
                    </div>

                    <div className="mt-5 flex h-36 items-end gap-2.5 border-b border-[#d4af37]/20 pb-3">
                      {last7DaysVisits.map((day) => {
                        const heightPct = Math.max(
                          day.count > 0 ? 16 : 6,
                          Math.round((day.count / maxDailyVisits) * 100),
                        );
                        return (
                          <div
                            key={day.key}
                            className="flex flex-1 flex-col items-center justify-end gap-1.5"
                          >
                            <span className="tabular-nums text-[11px] font-medium text-[#f5e6a8]">
                              {day.count}
                            </span>
                            <div className="flex h-24 w-full items-end justify-center">
                              <div
                                title={`${day.label}: ${day.count} visitas`}
                                className="w-full max-w-[32px] rounded-t-xs border-t border-[#f5e6a8]/60 bg-gradient-to-t from-[#6b4d14] via-[#b88f28] to-[#e7c767]"
                                style={{height: `${heightPct}%`}}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <div className="mt-2 flex gap-2.5">
                      {last7DaysVisits.map((day) => (
                        <span
                          key={day.key}
                          className="flex-1 text-center tabular-nums text-[10px] text-[#cbbca0]"
                        >
                          {day.label}
                        </span>
                      ))}
                    </div>
                    {lastVisitAt && (
                      <p className="mt-3 text-xs text-[#cbbca0]/80">
                        Último acesso: {formatShortDate(lastVisitAt)}
                      </p>
                    )}
                  </div>

                  {/* Recent Orders & 1-Tap Confirmation */}
                  <div className="border border-[#d4af37]/25 bg-[#352013]/65 p-5 sm:p-6 lg:col-span-6">
                    <div className="mb-4 flex items-center justify-between gap-2">
                      <h2 className="font-serif-display text-2xl font-semibold text-[#f3e9d2]">
                        Pedidos Recentes
                      </h2>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('financeiro');
                          setShowNewSaleForm(true);
                        }}
                        className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-sm border border-[#d4af37]/40 bg-[#24150c] px-3 text-xs font-medium text-[#f5e6a8] hover:border-[#f5e6a8]"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Nova Venda</span>
                      </button>
                    </div>

                    {sales.length === 0 ? (
                      <p className="py-8 text-center text-sm text-[#cbbca0]">
                        Nenhum pedido registrado ainda.
                      </p>
                    ) : (
                      <div className="divide-y divide-[#d4af37]/15">
                        {sales.slice(0, 5).map((sale) => (
                          <div
                            key={sale.id}
                            className="flex flex-wrap items-center justify-between gap-3 py-3"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-[#f3e9d2]">
                                {sale.cliente}
                              </p>
                              <p className="truncate text-xs text-[#cbbca0]">
                                {sale.itens.map((i) => i.nome).join(', ')} · {sale.canal}
                              </p>
                            </div>

                            <div className="flex items-center gap-2.5">
                              <span className="tabular-nums text-sm font-semibold text-[#f5e6a8]">
                                {formatCurrencyBRL(sale.total)}
                              </span>
                              {sale.status === 'pendente' ? (
                                <button
                                  type="button"
                                  disabled={saveBusy}
                                  onClick={() => handleUpdateSaleStatus(sale.id, 'concluida')}
                                  className="inline-flex min-h-[40px] cursor-pointer items-center rounded-sm border border-[#96a65a]/70 bg-[#333c1b] px-3 text-xs font-semibold text-[#dce6b3] hover:bg-[#414c23]"
                                >
                                  Confirmar
                                </button>
                              ) : (
                                <span className="inline-flex border border-[#96a65a]/50 bg-[#2d3816]/80 px-2 py-1 text-[10px] font-medium tracking-wider uppercase text-[#dce6b3]">
                                  Concluída
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ===================================================== */}
            {/* MÓDULO 2: GESTÃO COMPLETA DE PRODUTOS (CRUD)          */}
            {/* ===================================================== */}
            {activeTab === 'produtos' && (
              <div className="space-y-5">
                {/* Product Create / Edit Form */}
                {editingId && (
                  <div className="border border-[#d4af37]/45 bg-[#24150c] p-5 sm:p-7">
                    <div className="mb-5 flex items-center justify-between border-b border-[#d4af37]/20 pb-3">
                      <h2 className="font-serif-display text-2xl font-semibold text-[#f5e6a8]">
                        {editingId === 'new' ? 'Cadastrar Novo Produto' : `Editar: ${formState.nome}`}
                      </h2>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        aria-label="Fechar ficha do produto"
                        className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-sm border border-[#d4af37]/30 text-[#cbbca0] hover:text-[#f5e6a8]"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>

                    <form onSubmit={handleSaveProduct} className="space-y-5">
                      {/* Multi-Photo Upload (Mobile Camera / Gallery + URL) */}
                      <div className="border border-[#d4af37]/25 bg-[#2b1a10] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="text-xs font-medium tracking-wider uppercase text-[#f5e6a8]">
                              Fotos do Produto ({formState.fotos.length}/6)
                            </p>
                            <p className="text-xs text-[#cbbca0]">
                              Envie da galeria/câmera do celular ou cole uma URL abaixo.
                            </p>
                          </div>

                          <label className="btn-gold inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-sm px-4 text-xs font-semibold">
                            <Camera className="h-4 w-4" aria-hidden="true" />
                            <span>Adicionar Fotos</span>
                            <input
                              type="file"
                              accept="image/*"
                              capture="environment"
                              multiple
                              onChange={handlePhotoFilesUpload}
                              className="sr-only"
                            />
                          </label>
                        </div>

                        <div className="mt-3 flex gap-2">
                          <input
                            type="text"
                            value={formState.imageUrlInput}
                            onChange={(e) =>
                              setFormState({...formState, imageUrlInput: e.target.value})
                            }
                            placeholder="Ou cole URL https://..."
                            className="h-11 flex-1 rounded-sm border border-[#d4af37]/30 bg-[#24150c] px-3 text-sm text-[#f3e9d2] placeholder:text-[#cbbca0]/45 focus:border-[#d4af37] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={handleAddPhotoUrl}
                            className="inline-flex min-h-[44px] cursor-pointer items-center rounded-sm border border-[#d4af37]/45 bg-[#352013] px-4 text-xs font-medium text-[#f5e6a8] hover:bg-[#4c2f1a]"
                          >
                            Incluir URL
                          </button>
                        </div>

                        {formState.fotos.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-3">
                            {formState.fotos.map((photo, index) => (
                              <div
                                key={`${photo.slice(0, 20)}-${index}`}
                                className="relative h-20 w-24 overflow-hidden border border-[#d4af37]/50 bg-[#1e110a]"
                              >
                                <img
                                  src={photo}
                                  alt={`Foto ${index + 1}`}
                                  className="h-full w-full object-cover"
                                />
                                {index === 0 && (
                                  <span className="absolute bottom-0 inset-x-0 bg-[#24150c]/85 py-0.5 text-center text-[10px] font-medium text-[#f5e6a8]">
                                    Capa
                                  </span>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    setFormState((prev) => ({
                                      ...prev,
                                      fotos: prev.fotos.filter((_, i) => i !== index),
                                    }))
                                  }
                                  aria-label={`Remover foto ${index + 1}`}
                                  className="absolute top-1 right-1 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-[#4b161b]/90 text-white"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="sm:col-span-2">
                          <label
                            htmlFor="edit-nome"
                            className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
                          >
                            Nome da Peça / Produto
                          </label>
                          <input
                            id="edit-nome"
                            type="text"
                            required
                            value={formState.nome}
                            onChange={(e) => setFormState({...formState, nome: e.target.value})}
                            className="mt-1.5 h-12 w-full rounded-sm border border-[#d4af37]/35 bg-[#2b1a10] px-3.5 text-sm text-[#f3e9d2] focus:border-[#d4af37] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="edit-categoria"
                            className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
                          >
                            Categoria
                          </label>
                          <select
                            id="edit-categoria"
                            value={formState.categoria}
                            onChange={(e) =>
                              setFormState({
                                ...formState,
                                categoria: e.target.value as ProductCategory,
                              })
                            }
                            className="mt-1.5 h-12 w-full rounded-sm border border-[#d4af37]/35 bg-[#2b1a10] px-3 text-sm text-[#f3e9d2] focus:border-[#d4af37] focus:outline-none"
                          >
                            <option value="pintura">Pintura a Óleo</option>
                            <option value="decoupage">Caixa em Decoupage</option>
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="edit-status"
                            className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
                          >
                            Status na Vitrine
                          </label>
                          <select
                            id="edit-status"
                            value={formState.status}
                            onChange={(e) =>
                              setFormState({
                                ...formState,
                                status: e.target.value as BaseProductStatus,
                              })
                            }
                            className="mt-1.5 h-12 w-full rounded-sm border border-[#d4af37]/35 bg-[#2b1a10] px-3 text-sm text-[#f3e9d2] focus:border-[#d4af37] focus:outline-none"
                          >
                            <option value="disponivel">Disponível</option>
                            <option value="sob_encomenda">Reservado / Sob Encomenda</option>
                            <option value="vendido">Vendido / Esgotado</option>
                            <option value="rascunho">Rascunho / Oculto</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                          <label
                            htmlFor="edit-preco"
                            className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
                          >
                            Preço de Venda (R$)
                          </label>
                          <input
                            id="edit-preco"
                            type="number"
                            step="0.01"
                            min="1"
                            required
                            value={formState.preco}
                            onChange={(e) => setFormState({...formState, preco: e.target.value})}
                            className="mt-1.5 h-12 w-full tabular-nums rounded-sm border border-[#d4af37]/35 bg-[#2b1a10] px-3.5 text-sm text-[#f3e9d2] focus:border-[#d4af37] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="edit-custo"
                            className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
                          >
                            Custo Produção (Opcional)
                          </label>
                          <input
                            id="edit-custo"
                            type="number"
                            step="0.01"
                            min="0"
                            value={formState.custo}
                            onChange={(e) => setFormState({...formState, custo: e.target.value})}
                            placeholder="Ex.: 250"
                            className="mt-1.5 h-12 w-full tabular-nums rounded-sm border border-[#d4af37]/35 bg-[#2b1a10] px-3.5 text-sm text-[#f3e9d2] focus:border-[#d4af37] focus:outline-none"
                          />
                          {editorMarginPreview && (
                            <p className="tabular-nums mt-1 text-[11px] text-[#dce6b3]">
                              Margem: {formatCurrencyBRL(editorMarginPreview.profit)} (
                              {editorMarginPreview.pct}%)
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="edit-tecnica"
                            className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
                          >
                            Técnica
                          </label>
                          <input
                            id="edit-tecnica"
                            type="text"
                            required
                            value={formState.tecnica}
                            onChange={(e) => setFormState({...formState, tecnica: e.target.value})}
                            className="mt-1.5 h-12 w-full rounded-sm border border-[#d4af37]/35 bg-[#2b1a10] px-3.5 text-sm text-[#f3e9d2] focus:border-[#d4af37] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="edit-dimensoes"
                            className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
                          >
                            Dimensões
                          </label>
                          <input
                            id="edit-dimensoes"
                            type="text"
                            required
                            value={formState.dimensoes}
                            onChange={(e) =>
                              setFormState({...formState, dimensoes: e.target.value})
                            }
                            placeholder="Ex.: 60 × 80 cm"
                            className="mt-1.5 h-12 w-full rounded-sm border border-[#d4af37]/35 bg-[#2b1a10] px-3.5 text-sm text-[#f3e9d2] focus:border-[#d4af37] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="edit-materiais"
                          className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
                        >
                          Especificações e Materiais
                        </label>
                        <input
                          id="edit-materiais"
                          type="text"
                          required
                          value={formState.materiais}
                          onChange={(e) => setFormState({...formState, materiais: e.target.value})}
                          className="mt-1.5 h-12 w-full rounded-sm border border-[#d4af37]/35 bg-[#2b1a10] px-3.5 text-sm text-[#f3e9d2] focus:border-[#d4af37] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="edit-descricao"
                          className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
                        >
                          Descrição Detalhada
                        </label>
                        <textarea
                          id="edit-descricao"
                          rows={4}
                          required
                          value={formState.descricao}
                          onChange={(e) => setFormState({...formState, descricao: e.target.value})}
                          className="mt-1.5 w-full rounded-sm border border-[#d4af37]/35 bg-[#2b1a10] p-3.5 text-sm leading-relaxed text-[#f3e9d2] focus:border-[#d4af37] focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="inline-flex min-h-[48px] cursor-pointer items-center rounded-sm border border-[#d4af37]/35 px-6 text-xs font-medium text-[#cbbca0] hover:text-[#f3e9d2]"
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          disabled={saveBusy}
                          className="btn-gold inline-flex min-h-[48px] cursor-pointer items-center rounded-sm px-7 text-xs font-semibold tracking-wide disabled:opacity-60"
                        >
                          {saveBusy ? 'Salvando...' : 'Salvar Produto'}
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* Search Bar + Filter Chips + Storefront Sold Visibility Toggle */}
                <div className="space-y-3 border border-[#d4af37]/20 bg-[#352013]/60 p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative flex-1">
                      <Search
                        className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#cbbca0]"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Buscar por nome, categoria ou técnica..."
                        aria-label="Buscar produtos"
                        className="h-12 w-full rounded-sm border border-[#d4af37]/30 bg-[#24150c] pr-3.5 pl-10 text-sm text-[#f3e9d2] placeholder:text-[#cbbca0]/50 focus:border-[#d4af37] focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={handleToggleHideSold}
                        disabled={saveBusy}
                        aria-pressed={settings.hideSoldInStorefront}
                        className={`inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-sm border px-4 text-xs font-medium transition-colors ${
                          settings.hideSoldInStorefront
                            ? 'border-[#d4af37] bg-[#4a3216] text-[#f5e6a8]'
                            : 'border-[#d4af37]/30 bg-[#24150c] text-[#cbbca0]'
                        }`}
                      >
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {settings.hideSoldInStorefront
                            ? 'Vendidos ocultos da vitrine'
                            : 'Vendidos visíveis na vitrine'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={openNewProduct}
                        className="btn-gold hidden min-h-[48px] cursor-pointer items-center gap-2 rounded-sm px-5 text-xs font-semibold md:inline-flex"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        <span>Novo Produto</span>
                      </button>
                    </div>
                  </div>

                  {/* Quick Status Filter Chips */}
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        {id: 'todos', label: 'Todos'},
                        {id: 'disponivel', label: 'Disponíveis'},
                        {id: 'vendido', label: 'Vendidos'},
                        {id: 'sob_encomenda', label: 'Em Produção / Encomenda'},
                        {id: 'rascunho', label: 'Rascunhos'},
                      ] as const
                    ).map((chip) => {
                      const active = productFilterChip === chip.id;
                      return (
                        <button
                          key={chip.id}
                          type="button"
                          onClick={() => setProductFilterChip(chip.id)}
                          aria-pressed={active}
                          className={`min-h-[40px] cursor-pointer whitespace-nowrap border px-3.5 text-xs font-medium transition-colors ${
                            active
                              ? 'border-[#d4af37] bg-[#5a3a22] text-[#f5e6a8]'
                              : 'border-[#d4af37]/25 bg-[#24150c] text-[#cbbca0] hover:text-[#f3e9d2]'
                          }`}
                        >
                          {chip.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Mobile-First Product Cards List */}
                <div className="space-y-3">
                  {filteredProducts.length === 0 ? (
                    <div className="border border-[#d4af37]/20 bg-[#352013]/60 px-6 py-10 text-center text-sm text-[#cbbca0]">
                      Nenhum produto encontrado neste filtro.
                    </div>
                  ) : (
                    filteredProducts.map((product) => {
                      const thumb = product.fotos?.[0] || product.imagem;
                      return (
                        <article
                          key={product.id}
                          className="flex flex-col gap-4 border border-[#d4af37]/25 bg-[#352013]/75 p-4 lg:flex-row lg:items-center lg:justify-between"
                        >
                          {/* Left: Thumbnail + Info + Quick Price Trigger */}
                          <div className="flex items-start gap-3.5 sm:items-center">
                            <div className="h-16 w-20 shrink-0 overflow-hidden border border-[#d4af37]/45 bg-[#1e110a]">
                              {thumb ? (
                                <img
                                  src={thumb}
                                  alt={product.alt}
                                  referrerPolicy="no-referrer"
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center">
                                  <Palette className="h-5 w-5 text-[#d4af37]" aria-hidden="true" />
                                </div>
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`inline-flex whitespace-nowrap border px-2 py-0.5 text-[10px] font-medium tracking-wider uppercase ${getStatusBadgeClass(
                                    product.status,
                                  )}`}
                                >
                                  {getStatusLabel(product.status)}
                                </span>
                                <span className="text-[11px] text-[#cbbca0]">
                                  {product.categoria === 'pintura' ? 'Pintura a Óleo' : 'Decoupage'}
                                </span>
                              </div>

                              <h3 className="font-serif-display mt-1 text-lg font-semibold leading-snug text-[#f3e9d2]">
                                {product.nome}
                              </h3>

                              <div className="mt-1 flex flex-wrap items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setQuickPriceProduct(product);
                                    setQuickPriceValue(String(product.preco));
                                  }}
                                  title="Alterar preço rapidamente"
                                  className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-sm border border-[#d4af37]/35 bg-[#24150c] px-2.5 text-sm font-semibold tabular-nums text-[#f5e6a8] transition-colors hover:border-[#f5e6a8]"
                                >
                                  <Tag className="h-3.5 w-3.5 text-[#d4af37]" aria-hidden="true" />
                                  <span>{formatCurrencyBRL(product.preco)}</span>
                                </button>

                                {product.custo !== undefined && (
                                  <span className="tabular-nums text-xs text-[#cbbca0]">
                                    Custo: {formatCurrencyBRL(product.custo)}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Right: Quick Status Selector + Edit + Safe Delete */}
                          <div className="flex flex-wrap items-center gap-2.5 border-t border-[#d4af37]/15 pt-3 lg:border-t-0 lg:pt-0">
                            <select
                              aria-label={`Alterar status de ${product.nome}`}
                              value={product.status}
                              disabled={saveBusy}
                              onChange={(e) =>
                                handleQuickStatusChange(
                                  product.id,
                                  e.target.value as BaseProductStatus,
                                )
                              }
                              className="h-12 flex-1 rounded-sm border border-[#d4af37]/35 bg-[#24150c] px-3 text-xs font-medium text-[#f3e9d2] focus:border-[#d4af37] focus:outline-none sm:flex-none"
                            >
                              <option value="disponivel">Disponível</option>
                              <option value="sob_encomenda">Sob Encomenda</option>
                              <option value="vendido">Vendido</option>
                              <option value="rascunho">Rascunho (Oculto)</option>
                            </select>

                            <button
                              type="button"
                              onClick={() => openEditProduct(product)}
                              className="inline-flex min-h-[48px] cursor-pointer items-center gap-1.5 rounded-sm border border-[#d4af37]/45 bg-[#24150c] px-4 text-xs font-medium text-[#f5e6a8] hover:border-[#f5e6a8]"
                            >
                              <Pencil className="h-4 w-4" aria-hidden="true" />
                              <span>Editar</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setDeleteTargetProduct(product)}
                              aria-label={`Excluir ${product.nome}`}
                              className="inline-flex min-h-[48px] min-w-[48px] cursor-pointer items-center justify-center rounded-sm border border-[#9b3b42]/50 bg-[#3d191c]/70 text-[#f3d2d4] hover:bg-[#5a2227]"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* ===================================================== */}
            {/* MÓDULO 3: CONTROLE FINANCEIRO COMPLETO                */}
            {/* ===================================================== */}
            {activeTab === 'financeiro' && (
              <div className="space-y-6">
                {/* Cash Flow Summary KPIs */}
                <div className="grid grid-cols-1 divide-y divide-[#d4af37]/20 border border-[#d4af37]/25 bg-[#352013]/75 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  <div className="p-5">
                    <p className="flex items-center gap-1.5 text-xs tracking-wider uppercase text-[#cbbca0]">
                      <ArrowUpRight className="h-4 w-4 text-[#b8c87a]" aria-hidden="true" />
                      <span>Entradas Totais</span>
                    </p>
                    <p className="font-serif-display tabular-nums mt-2 text-3xl font-semibold text-[#dce6b3]">
                      {formatCurrencyBRL(erpMetrics.totalInflow)}
                    </p>
                    <p className="mt-1 text-xs text-[#cbbca0]">
                      Vendas automáticas + receitas extras
                    </p>
                  </div>

                  <div className="p-5">
                    <p className="flex items-center gap-1.5 text-xs tracking-wider uppercase text-[#cbbca0]">
                      <ArrowDownRight className="h-4 w-4 text-[#f3d2d4]" aria-hidden="true" />
                      <span>Saídas / Despesas</span>
                    </p>
                    <p className="font-serif-display tabular-nums mt-2 text-3xl font-semibold text-[#f3d2d4]">
                      {formatCurrencyBRL(erpMetrics.totalExpenses)}
                    </p>
                    <p className="mt-1 text-xs text-[#cbbca0]">
                      Materiais, tintas, molduras e envios
                    </p>
                  </div>

                  <div className="p-5">
                    <p className="flex items-center gap-1.5 text-xs tracking-wider uppercase text-[#cbbca0]">
                      <Wallet className="h-4 w-4 text-[#d4af37]" aria-hidden="true" />
                      <span>Saldo / Lucro Líquido</span>
                    </p>
                    <p
                      className={`font-serif-display tabular-nums mt-2 text-3xl font-semibold ${
                        erpMetrics.netProfit >= 0 ? 'text-[#f5e6a8]' : 'text-[#f3d2d4]'
                      }`}
                    >
                      {formatCurrencyBRL(erpMetrics.netProfit)}
                    </p>
                    <p className="mt-1 text-xs text-[#cbbca0]">Resultado líquido do ateliê</p>
                  </div>
                </div>

                {/* Action Buttons Row */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex border border-[#d4af37]/30 bg-[#24150c] p-1">
                    {(
                      [
                        {id: 'todos', label: 'Todos'},
                        {id: 'entradas', label: 'Entradas'},
                        {id: 'saidas', label: 'Saídas'},
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setCashFilter(f.id)}
                        className={`min-h-[40px] cursor-pointer px-4 text-xs font-medium transition-colors ${
                          cashFilter === f.id
                            ? 'bg-[#5a3a22] text-[#f5e6a8]'
                            : 'text-[#cbbca0] hover:text-[#f3e9d2]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setShowFinanceForm((prev) => !prev);
                        setShowNewSaleForm(false);
                      }}
                      className="btn-gold inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-sm px-5 text-xs font-semibold"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Lançar Despesa / Receita</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowNewSaleForm((prev) => !prev);
                        setShowFinanceForm(false);
                      }}
                      className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-sm border border-[#d4af37]/45 bg-[#352013] px-5 text-xs font-medium text-[#f5e6a8] hover:bg-[#4c2f1a]"
                    >
                      <DollarSign className="h-4 w-4 text-[#d4af37]" aria-hidden="true" />
                      <span>Registrar Venda</span>
                    </button>
                  </div>
                </div>

                {/* Manual Expense / Extra Revenue Form */}
                {showFinanceForm && (
                  <div className="border border-[#d4af37]/45 bg-[#24150c] p-5 sm:p-6">
                    <div className="mb-4 flex items-center justify-between border-b border-[#d4af37]/20 pb-3">
                      <h2 className="font-serif-display text-2xl font-semibold text-[#f5e6a8]">
                        Novo Lançamento Financeiro
                      </h2>
                      <button
                        type="button"
                        onClick={() => setShowFinanceForm(false)}
                        className="inline-flex h-10 w-10 cursor-pointer items-center justify-center text-[#cbbca0]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <form onSubmit={handleCreateFinanceEntry} className="space-y-4">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                        <div>
                          <label
                            htmlFor="fin-type"
                            className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
                          >
                            Tipo
                          </label>
                          <select
                            id="fin-type"
                            value={finType}
                            onChange={(e) => setFinType(e.target.value as FinancialEntryType)}
                            className="mt-1.5 h-12 w-full rounded-sm border border-[#d4af37]/35 bg-[#2b1a10] px-3 text-sm text-[#f3e9d2]"
                          >
                            <option value="despesa">Saída (Despesa)</option>
                            <option value="receita">Entrada (Receita Extra)</option>
                          </select>
                        </div>

                        <div className="sm:col-span-2">
                          <label
                            htmlFor="fin-title"
                            className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
                          >
                            Descrição / Título
                          </label>
                          <input
                            id="fin-title"
                            type="text"
                            required
                            value={finTitle}
                            onChange={(e) => setFinTitle(e.target.value)}
                            placeholder="Ex.: Compra de telas em linho e verniz"
                            className="mt-1.5 h-12 w-full rounded-sm border border-[#d4af37]/35 bg-[#2b1a10] px-3.5 text-sm text-[#f3e9d2]"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="fin-value"
                            className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
                          >
                            Valor (R$)
                          </label>
                          <input
                            id="fin-value"
                            type="number"
                            step="0.01"
                            min="0.01"
                            required
                            value={finValue}
                            onChange={(e) => setFinValue(e.target.value)}
                            className="mt-1.5 h-12 w-full tabular-nums rounded-sm border border-[#d4af37]/35 bg-[#2b1a10] px-3.5 text-sm text-[#f3e9d2]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div>
                          <label
                            htmlFor="fin-cat"
                            className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
                          >
                            Categoria
                          </label>
                          <select
                            id="fin-cat"
                            value={finCategory}
                            onChange={(e) => setFinCategory(e.target.value)}
                            className="mt-1.5 h-12 w-full rounded-sm border border-[#d4af37]/35 bg-[#2b1a10] px-3 text-sm text-[#f3e9d2]"
                          >
                            {EXPENSE_CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="fin-date"
                            className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
                          >
                            Data
                          </label>
                          <input
                            id="fin-date"
                            type="date"
                            value={finDate}
                            onChange={(e) => setFinDate(e.target.value)}
                            className="mt-1.5 h-12 w-full rounded-sm border border-[#d4af37]/35 bg-[#2b1a10] px-3.5 text-sm text-[#f3e9d2]"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="fin-notes"
                            className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
                          >
                            Observação (opcional)
                          </label>
                          <input
                            id="fin-notes"
                            type="text"
                            value={finNotes}
                            onChange={(e) => setFinNotes(e.target.value)}
                            className="mt-1.5 h-12 w-full rounded-sm border border-[#d4af37]/35 bg-[#2b1a10] px-3.5 text-sm text-[#f3e9d2]"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setShowFinanceForm(false)}
                          className="min-h-[48px] cursor-pointer rounded-sm border border-[#d4af37]/30 px-5 text-xs text-[#cbbca0]"
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          disabled={saveBusy}
                          className="btn-gold min-h-[48px] cursor-pointer rounded-sm px-6 text-xs font-semibold"
                        >
                          {saveBusy ? 'Salvando...' : 'Salvar Lançamento'}
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* Manual Sale Registration Form */}
                {showNewSaleForm && (
                  <div className="border border-[#d4af37]/45 bg-[#24150c] p-5 sm:p-6">
                    <div className="mb-4 flex items-center justify-between border-b border-[#d4af37]/20 pb-3">
                      <h2 className="font-serif-display text-2xl font-semibold text-[#f5e6a8]">
                        Registrar Venda Direta
                      </h2>
                      <button
                        type="button"
                        onClick={() => setShowNewSaleForm(false)}
                        className="inline-flex h-10 w-10 cursor-pointer items-center justify-center text-[#cbbca0]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <form onSubmit={handleCreateSale} className="space-y-4">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div>
                          <label
                            htmlFor="sale-customer"
                            className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
                          >
                            Cliente
                          </label>
                          <input
                            id="sale-customer"
                            type="text"
                            required
                            value={saleCustomer}
                            onChange={(e) => setSaleCustomer(e.target.value)}
                            className="mt-1.5 h-12 w-full rounded-sm border border-[#d4af37]/35 bg-[#2b1a10] px-3.5 text-sm text-[#f3e9d2]"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="sale-channel"
                            className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
                          >
                            Canal
                          </label>
                          <select
                            id="sale-channel"
                            value={saleChannel}
                            onChange={(e) => setSaleChannel(e.target.value as SaleChannel)}
                            className="mt-1.5 h-12 w-full rounded-sm border border-[#d4af37]/35 bg-[#2b1a10] px-3 text-sm text-[#f3e9d2]"
                          >
                            <option value="WhatsApp">WhatsApp</option>
                            <option value="Ateliê Presencial">Ateliê Presencial</option>
                            <option value="Instagram">Instagram</option>
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="sale-status"
                            className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
                          >
                            Status
                          </label>
                          <select
                            id="sale-status"
                            value={saleStatus}
                            onChange={(e) => setSaleStatus(e.target.value as SaleStatus)}
                            className="mt-1.5 h-12 w-full rounded-sm border border-[#d4af37]/35 bg-[#2b1a10] px-3 text-sm text-[#f3e9d2]"
                          >
                            <option value="concluida">Concluída (Entra no Caixa)</option>
                            <option value="pendente">Pendente</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {availableForSale.map((item) => {
                          const checked = saleSelectedIds.includes(item.id);
                          return (
                            <label
                              key={item.id}
                              className={`flex min-h-[48px] cursor-pointer items-center justify-between gap-3 border px-3.5 py-2 text-sm ${
                                checked
                                  ? 'border-[#d4af37] bg-[#3e2615] text-[#f5e6a8]'
                                  : 'border-[#d4af37]/25 bg-[#2b1a10] text-[#cbbca0]'
                              }`}
                            >
                              <span className="flex items-center gap-2.5">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSaleSelectedIds((prev) => [...prev, item.id]);
                                    } else {
                                      setSaleSelectedIds((prev) =>
                                        prev.filter((id) => id !== item.id),
                                      );
                                    }
                                  }}
                                  className="h-4 w-4 accent-[#d4af37]"
                                />
                                <span className="truncate">{item.nome}</span>
                              </span>
                              <span className="tabular-nums text-xs font-semibold text-[#f5e6a8]">
                                {formatCurrencyBRL(item.preco)}
                              </span>
                            </label>
                          );
                        })}
                      </div>

                      <div className="flex justify-end gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setShowNewSaleForm(false)}
                          className="min-h-[48px] cursor-pointer rounded-sm border border-[#d4af37]/30 px-5 text-xs text-[#cbbca0]"
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          disabled={saveBusy || saleSelectedIds.length === 0}
                          className="btn-gold min-h-[48px] cursor-pointer rounded-sm px-6 text-xs font-semibold disabled:opacity-50"
                        >
                          {saveBusy ? 'Registrando...' : 'Salvar Venda'}
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* Unified Cash Flow Ledger */}
                <div className="border border-[#d4af37]/25 bg-[#352013]/65">
                  <div className="border-b border-[#d4af37]/20 px-5 py-4">
                    <h2 className="font-serif-display text-2xl font-semibold text-[#f3e9d2]">
                      Extrato do Fluxo de Caixa
                    </h2>
                  </div>

                  {cashFlowLedger.length === 0 ? (
                    <p className="px-5 py-10 text-center text-sm text-[#cbbca0]">
                      Nenhum lançamento encontrado para este filtro.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#d4af37]/15">
                      {cashFlowLedger.map((entry) => (
                        <div
                          key={`${entry.source}-${entry.id}`}
                          className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`inline-flex border px-2 py-0.5 text-[10px] font-medium tracking-wider uppercase ${
                                  entry.kind === 'entrada'
                                    ? 'border-[#96a65a]/65 bg-[#2d3816] text-[#dce6b3]'
                                    : 'border-[#9b3b42]/70 bg-[#4b161b] text-[#f3d2d4]'
                                }`}
                              >
                                {entry.kind === 'entrada' ? 'Entrada' : 'Saída'}
                              </span>
                              <span className="text-xs text-[#cbbca0]">{entry.categoria}</span>
                              <span className="tabular-nums text-xs text-[#cbbca0]/70">
                                · {formatShortDate(entry.data)}
                              </span>
                            </div>
                            <p className="mt-1 font-medium text-[#f3e9d2]">{entry.titulo}</p>
                            <p className="truncate text-xs text-[#cbbca0]">{entry.subtitulo}</p>
                          </div>

                          <div className="flex items-center gap-3">
                            <span
                              className={`tabular-nums text-base font-semibold ${
                                entry.kind === 'entrada' ? 'text-[#dce6b3]' : 'text-[#f3d2d4]'
                              }`}
                            >
                              {entry.kind === 'entrada' ? '+' : '-'}{' '}
                              {formatCurrencyBRL(entry.valor)}
                            </span>

                            {entry.source === 'manual' && (
                              <button
                                type="button"
                                onClick={() => handleDeleteFinanceEntry(entry.id)}
                                aria-label={`Remover lançamento ${entry.titulo}`}
                                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-sm border border-[#9b3b42]/45 bg-[#3d191c]/60 text-[#f3d2d4] hover:bg-[#5a2227]"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ================================================================= */}
      {/* MOBILE-FIRST FIXED BOTTOM NAVIGATION (3 TABS) & QUICK-ADD (+)     */}
      {/* ================================================================= */}
      {isAuthenticated && (
        <>
          {/* Quick-Add Floating Action Menu (+) */}
          <div className="fixed right-4 bottom-20 z-30 flex flex-col items-end gap-2 md:bottom-6 md:right-6">
            {quickMenuOpen && (
              <div className="flex flex-col gap-2 border border-[#d4af37]/45 bg-[#24150c] p-2 shadow-[0_18px_40px_rgba(0,0,0,0.85)]">
                <button
                  type="button"
                  onClick={openNewProduct}
                  className="inline-flex min-h-[48px] cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-sm px-4 text-xs font-semibold text-[#f5e6a8] hover:bg-[#3e2615]"
                >
                  <Package className="h-4 w-4 text-[#d4af37]" aria-hidden="true" />
                  <span>Cadastrar Novo Produto</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuickMenuOpen(false);
                    setActiveTab('financeiro');
                    setShowFinanceForm(true);
                  }}
                  className="inline-flex min-h-[48px] cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-sm px-4 text-xs font-semibold text-[#f5e6a8] hover:bg-[#3e2615]"
                >
                  <Wallet className="h-4 w-4 text-[#d4af37]" aria-hidden="true" />
                  <span>Lançar Despesa / Receita</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setQuickMenuOpen((prev) => !prev)}
              aria-expanded={quickMenuOpen}
              aria-label="Atalho rápido de criação"
              className="btn-gold inline-flex h-13 w-13 cursor-pointer items-center justify-center rounded-full shadow-[0_12px_28px_rgba(0,0,0,0.75)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5e6a8]"
            >
              <Plus
                className={`h-6 w-6 transition-transform duration-150 ${
                  quickMenuOpen ? 'rotate-45' : ''
                }`}
                aria-hidden="true"
              />
            </button>
          </div>

          {/* Mobile Fixed Bottom Tab Bar (3 Tabs) */}
          <nav
            aria-label="Navegação administrativa móvel"
            className="fixed inset-x-0 bottom-0 z-40 grid h-16 grid-cols-3 border-t border-[#d4af37]/35 bg-[#1e110a]/95 backdrop-blur-md md:hidden"
          >
            {(
              [
                {id: 'dashboard', label: 'Dashboard', icon: BarChart3},
                {id: 'produtos', label: 'Produtos', icon: Package},
                {id: 'financeiro', label: 'Financeiro', icon: Wallet},
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex min-h-[48px] cursor-pointer flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                    active ? 'text-[#f5e6a8]' : 'text-[#cbbca0]'
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 ${active ? 'text-[#d4af37]' : 'text-[#cbbca0]'}`}
                    aria-hidden="true"
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </>
      )}

      {/* ================================================================= */}
      {/* MODAL: ALTERAÇÃO RÁPIDA DE PREÇO                                  */}
      {/* ================================================================= */}
      {quickPriceProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-price-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#120a05]/85 p-4 backdrop-blur-sm"
          onClick={() => setQuickPriceProduct(null)}
        >
          <div
            className="w-full max-w-md border border-[#d4af37]/45 bg-[#2b1a10] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#d4af37]/20 pb-3">
              <div>
                <p className="text-[11px] tracking-widest uppercase text-[#d4af37]">
                  Alteração Rápida de Preço
                </p>
                <h3
                  id="quick-price-title"
                  className="font-serif-display mt-1 text-2xl font-semibold text-[#f3e9d2]"
                >
                  {quickPriceProduct.nome}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setQuickPriceProduct(null)}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center text-[#cbbca0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveQuickPrice} className="mt-5 space-y-4">
              <p className="text-xs text-[#cbbca0]">
                Preço atual:{' '}
                <strong className="tabular-nums text-[#f5e6a8]">
                  {formatCurrencyBRL(quickPriceProduct.preco)}
                </strong>
              </p>

              <div>
                <label
                  htmlFor="quick-price-input"
                  className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
                >
                  Novo Preço (R$)
                </label>
                <input
                  id="quick-price-input"
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  value={quickPriceValue}
                  onChange={(e) => setQuickPriceValue(e.target.value)}
                  className="mt-1.5 h-12 w-full tabular-nums rounded-sm border border-[#d4af37]/40 bg-[#24150c] px-4 text-lg font-semibold text-[#f5e6a8] focus:border-[#d4af37] focus:outline-none"
                />
              </div>

              {/* Quick Percentage Discount Buttons */}
              <div>
                <p className="mb-2 text-xs text-[#cbbca0]">Aplicar desconto rápido:</p>
                <div className="grid grid-cols-4 gap-2">
                  {[5, 10, 15, 20].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => {
                        const discounted = Math.round(quickPriceProduct.preco * (1 - pct / 100));
                        setQuickPriceValue(String(discounted));
                      }}
                      className="min-h-[44px] cursor-pointer border border-[#d4af37]/35 bg-[#352013] text-xs font-semibold tabular-nums text-[#f5e6a8] hover:border-[#d4af37] hover:bg-[#4c2f1a]"
                    >
                      -{pct}%
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setQuickPriceProduct(null)}
                  className="min-h-[48px] flex-1 cursor-pointer rounded-sm border border-[#d4af37]/30 text-xs font-medium text-[#cbbca0]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saveBusy}
                  className="btn-gold min-h-[48px] flex-1 cursor-pointer rounded-sm text-xs font-semibold"
                >
                  {saveBusy ? 'Salvando...' : 'Atualizar Preço'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL: EXCLUSÃO SEGURA DE PRODUTO                                 */}
      {/* ================================================================= */}
      {deleteTargetProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="safe-delete-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#120a05]/85 p-4 backdrop-blur-sm"
          onClick={() => setDeleteTargetProduct(null)}
        >
          <div
            className="w-full max-w-md border border-[#9b3b42]/70 bg-[#2b1a10] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3
              id="safe-delete-title"
              className="font-serif-display text-2xl font-semibold text-[#f3e9d2]"
            >
              Excluir Produto
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#cbbca0]">
              Tem certeza que deseja excluir permanentemente este produto? Esta ação não pode ser
              desfeita.
            </p>
            <p className="mt-2 border border-[#d4af37]/20 bg-[#24150c] px-3 py-2 text-sm font-medium text-[#f5e6a8]">
              {deleteTargetProduct.nome}
            </p>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                disabled={saveBusy}
                onClick={handleHideInsteadOfDelete}
                className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-sm border border-[#d4af37]/45 bg-[#352013] px-4 text-xs font-semibold text-[#f5e6a8] hover:bg-[#4c2f1a]"
              >
                <EyeOff className="h-4 w-4" aria-hidden="true" />
                <span>Apenas ocultar da vitrine (Rascunho)</span>
              </button>

              <button
                type="button"
                disabled={saveBusy}
                onClick={handleConfirmPermanentDelete}
                className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-sm bg-[#7b2329] px-4 text-xs font-semibold text-white hover:bg-[#962c33]"
              >
                Excluir permanentemente
              </button>

              <button
                type="button"
                onClick={() => setDeleteTargetProduct(null)}
                className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center text-xs text-[#cbbca0] hover:text-[#f3e9d2]"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
