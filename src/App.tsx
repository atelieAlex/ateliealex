/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useEffect, useMemo, useRef, useState} from 'react';
import {Eye} from 'lucide-react';
import {AboutSection} from './components/AboutSection';
import {AdminPanel} from './components/AdminPanel';
import {CartDrawer} from './components/CartDrawer';
import {ContactSection} from './components/ContactSection';
import {Footer} from './components/Footer';
import {
  GallerySection,
  type CategoryFilter,
  type StatusFilter,
} from './components/GallerySection';
import {Hero} from './components/Hero';
import {Navbar, type ActiveView} from './components/Navbar';
import {PresentationTab} from './components/PresentationTab';
import {ProductModal} from './components/ProductModal';
import {WhatsAppIcon} from './components/WhatsAppIcon';
import {
  PRODUCTS as INITIAL_PRODUCTS,
  WHATSAPP_NUMBER,
  type EffectiveProductStatus,
  type Product,
  type StoreSettings,
} from './data/products';

export default function App() {
  // Catalog & site visit counter synchronized with Express backend
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [visitCount, setVisitCount] = useState<number>(0);

  // Active tab/view: Galeria (store), Apresentação do Ateliê (presentation), Painel Admin (admin)
  const [activeView, setActiveView] = useState<ActiveView>(() => {
    if (window.location.hash === '#admin') return 'admin';
    if (window.location.hash === '#apresentacao') return 'presentation';
    return 'store';
  });

  // Admin auth token & shopping cart held purely in JS/React memory (no localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [cartItems, setCartItems] = useState<Product[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('todas');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('todos');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const visitRecordedRef = useRef(false);

  useEffect(() => {
    let active = true;

    async function loadInitialData() {
      try {
        const productsRes = await fetch('/api/products');
        if (productsRes.ok) {
          const data = (await productsRes.json()) as {products?: Product[]};
          if (active && Array.isArray(data.products)) {
            setProducts(data.products);
          }
        }
      } catch {
        // Keep initial bundled catalog if server is temporarily unavailable
      }

      if (!visitRecordedRef.current) {
        visitRecordedRef.current = true;
        try {
          const visitRes = await fetch('/api/visits', {method: 'POST'});
          if (visitRes.ok) {
            const visitData = (await visitRes.json()) as {visitCount?: number};
            if (active && typeof visitData.visitCount === 'number') {
              setVisitCount(visitData.visitCount);
            }
          }
        } catch {
          // Ignore transient network errors
        }
      }
    }

    void loadInitialData();
    return () => {
      active = false;
    };
  }, []);

  // Keep cart items synchronized if admin updates price/title/status or deletes a product
  const handleProductsUpdated = (updatedList: Product[], _settings?: StoreSettings) => {
    setProducts(updatedList);
    setCartItems((prev) =>
      prev
        .map((cartItem) => updatedList.find((p) => p.id === cartItem.id))
        .filter((item): item is Product => Boolean(item && item.status === 'disponivel')),
    );
    setSelectedProduct((prev) =>
      prev ? updatedList.find((p) => p.id === prev.id) ?? null : null,
    );
  };

  const cartIds = useMemo(() => new Set(cartItems.map((item) => item.id)), [cartItems]);

  const getEffectiveStatus = (product: Product): EffectiveProductStatus => {
    if (product.status === 'vendido') return 'vendido';
    if (product.status === 'sob_encomenda') return 'sob_encomenda';
    if (product.status === 'rascunho') return 'rascunho';
    if (cartIds.has(product.id)) return 'reservado';
    return 'disponivel';
  };

  const showToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((current) => (current === message ? null : current));
    }, 3400);
  };

  const handleAddToCart = (product: Product) => {
    if (product.status !== 'disponivel' || cartIds.has(product.id)) return;
    setCartItems((prev) => [...prev, product]);
    showToast(`"${product.nome}" reservado no seu carrinho.`);
  };

  const handleRemoveFromCart = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== productId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const openStoreAndScroll = (targetId?: string) => {
    setActiveView('store');
    window.history.replaceState(null, '', targetId ? `#${targetId}` : '#inicio');
    window.requestAnimationFrame(() => {
      if (targetId) {
        document.getElementById(targetId)?.scrollIntoView({behavior: 'smooth'});
      } else {
        window.scrollTo({top: 0, behavior: 'smooth'});
      }
    });
  };

  const handleNavigateCategory = (category: 'pintura' | 'decoupage') => {
    setCategoryFilter(category);
    const targetId = category === 'pintura' ? 'pinturas' : 'decoupage';
    openStoreAndScroll(targetId);
  };

  const handleOpenPresentation = () => {
    setActiveView('presentation');
    window.history.replaceState(null, '', '#apresentacao');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleOpenAdmin = () => {
    setActiveView('admin');
    window.history.replaceState(null, '', '#admin');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  return (
    <div className="atelier-surface min-h-screen text-[#f3e9d2]">
      <Navbar
        cartCount={cartItems.length}
        activeView={activeView}
        onOpenCart={() => setIsCartOpen(true)}
        onSelectHome={() => openStoreAndScroll()}
        onSelectPresentation={handleOpenPresentation}
        onNavigateCategory={handleNavigateCategory}
        onNavigateContact={() => openStoreAndScroll('contato')}
      />

      {/* Top-of-page Visitor Counter Bar */}
      <div className="border-b border-[#d4af37]/20 bg-[#1e110a]/95 pt-16">
        <div className="mx-auto flex h-9 max-w-6xl items-center justify-between gap-4 px-4 text-xs text-[#cbbca0] sm:px-6 lg:px-8">
          <span className="truncate">Ateliê Alex · Arte Feita à Mão com História e Propósito</span>
          <div
            aria-label={`Contador de visitantes: ${visitCount}`}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap tabular-nums font-medium text-[#f5e6a8]"
          >
            <Eye className="h-3.5 w-3.5 text-[#d4af37]" aria-hidden="true" />
            <span>Visitantes: {visitCount.toLocaleString('pt-BR')}</span>
          </div>
        </div>
      </div>

      <main>
        {activeView === 'admin' ? (
          <AdminPanel
            publicProducts={products}
            visitCount={visitCount}
            adminToken={adminToken}
            onTokenChange={setAdminToken}
            onPublicProductsUpdated={handleProductsUpdated}
            onBackToStore={() => openStoreAndScroll('galeria')}
          />
        ) : activeView === 'presentation' ? (
          <PresentationTab
            onExploreGallery={() => openStoreAndScroll('galeria')}
            onGoToContact={() => openStoreAndScroll('contato')}
          />
        ) : (
          <>
            <Hero />

            <GallerySection
              products={products}
              cartIds={cartIds}
              categoryFilter={categoryFilter}
              statusFilter={statusFilter}
              onCategoryFilterChange={setCategoryFilter}
              onStatusFilterChange={setStatusFilter}
              onSelectProduct={(product) => setSelectedProduct(product)}
              onAddToCart={handleAddToCart}
              onOpenAdmin={handleOpenAdmin}
            />

            <AboutSection onOpenPresentation={handleOpenPresentation} />

            <ContactSection />
          </>
        )}
      </main>

      <Footer
        visitCount={visitCount}
        onOpenPresentation={handleOpenPresentation}
        onOpenAdmin={handleOpenAdmin}
      />

      <ProductModal
        product={selectedProduct}
        effectiveStatus={selectedProduct ? getEffectiveStatus(selectedProduct) : null}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        onRemoveFromCart={handleRemoveFromCart}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        onClose={() => setIsCartOpen(false)}
        onRemoveItem={handleRemoveFromCart}
        onClearCart={handleClearCart}
      />

      {/* Floating WhatsApp Direct Action Button (hidden in Admin view to keep mobile ERP controls clear) */}
      {activeView !== 'admin' && (
        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
            'Olá, Alex! Vim pelo site do Ateliê Alex e gostaria de atendimento.',
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Falar pelo WhatsApp (68) 99282-7744"
          className="fixed right-4 bottom-4 z-30 inline-flex h-11 items-center gap-2.5 rounded-full border border-[#d4af37]/65 bg-[#1b5e38] px-4 text-sm font-medium text-[#f3e9d2] shadow-[0_12px_28px_rgba(0,0,0,0.65)] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#227446] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5e6a8]"
        >
          <WhatsAppIcon className="h-5 w-5 text-white" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
      )}

      {/* Non-intrusive live toast notification when reserving a unique artwork */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-20 z-40 flex items-center gap-4 border border-[#d4af37]/55 bg-[#24150c]/95 px-4 py-3 text-sm text-[#f3e9d2] shadow-[0_14px_34px_rgba(0,0,0,0.85)] backdrop-blur-md"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => {
              setToastMessage(null);
              setIsCartOpen(true);
            }}
            className="cursor-pointer whitespace-nowrap font-semibold text-[#f5e6a8] underline underline-offset-4 hover:text-white"
          >
            Ver carrinho
          </button>
        </div>
      )}
    </div>
  );
}
