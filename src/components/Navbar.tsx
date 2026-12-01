import {useState, type MouseEvent} from 'react';
import {Menu, ShoppingBag, X} from 'lucide-react';

export type ActiveView = 'store' | 'presentation' | 'admin';

interface NavbarProps {
  cartCount: number;
  activeView: ActiveView;
  onOpenCart: () => void;
  onSelectHome: () => void;
  onSelectPresentation: () => void;
  onNavigateCategory: (category: 'pintura' | 'decoupage') => void;
  onNavigateContact: () => void;
}

export function Navbar({
  cartCount,
  activeView,
  onOpenCart,
  onSelectHome,
  onSelectPresentation,
  onNavigateCategory,
  onNavigateContact,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleHome = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    onSelectHome();
  };

  const handlePresentation = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    onSelectPresentation();
  };

  const handleCategory = (
    event: MouseEvent<HTMLAnchorElement>,
    category: 'pintura' | 'decoupage',
  ) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    onNavigateCategory(category);
  };

  const handleContact = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    onNavigateContact();
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[#d4af37]/25 bg-[#24150c]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Wordmark */}
        <a
          href="#inicio"
          onClick={handleHome}
          className="font-serif-display text-gold-gradient shrink-0 whitespace-nowrap text-2xl font-bold tracking-wide sm:text-[1.65rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d4af37]"
        >
          Ateliê Alex
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Navegação principal"
          className="hidden items-center gap-7 text-sm font-medium text-[#e7dac0] lg:flex"
        >
          <a
            href="#inicio"
            onClick={handleHome}
            className={`shrink-0 whitespace-nowrap border-b py-1 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d4af37] ${
              activeView === 'store'
                ? 'border-[#d4af37] text-[#f5e6a8]'
                : 'border-transparent hover:border-[#d4af37] hover:text-[#f5e6a8]'
            }`}
          >
            Início
          </a>
          <a
            href="#apresentacao"
            onClick={handlePresentation}
            className={`shrink-0 whitespace-nowrap border-b py-1 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d4af37] ${
              activeView === 'presentation'
                ? 'border-[#d4af37] text-[#f5e6a8]'
                : 'border-transparent hover:border-[#d4af37] hover:text-[#f5e6a8]'
            }`}
          >
            Apresentação
          </a>
          <a
            href="#pinturas"
            onClick={(e) => handleCategory(e, 'pintura')}
            className="shrink-0 whitespace-nowrap border-b border-transparent py-1 transition-colors duration-150 hover:border-[#d4af37] hover:text-[#f5e6a8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d4af37]"
          >
            Pinturas a Óleo
          </a>
          <a
            href="#decoupage"
            onClick={(e) => handleCategory(e, 'decoupage')}
            className="shrink-0 whitespace-nowrap border-b border-transparent py-1 transition-colors duration-150 hover:border-[#d4af37] hover:text-[#f5e6a8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d4af37]"
          >
            Caixas em Decoupage
          </a>
          <a
            href="#contato"
            onClick={handleContact}
            className="shrink-0 whitespace-nowrap border-b border-transparent py-1 transition-colors duration-150 hover:border-[#d4af37] hover:text-[#f5e6a8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d4af37]"
          >
            Contato
          </a>
        </nav>

        {/* Zone 3: Primary Action (Cart + Mobile menu trigger) */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Abrir carrinho de compras, ${cartCount} ${cartCount === 1 ? 'obra' : 'obras'}`}
            className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-sm border border-[#d4af37]/50 bg-[#3e2615]/80 px-3.5 text-sm font-medium text-[#f5e6a8] transition-colors duration-150 hover:border-[#f5e6a8] hover:bg-[#5a3a22] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4af37]"
          >
            <ShoppingBag className="h-4 w-4 text-[#d4af37]" aria-hidden="true" />
            <span className="hidden sm:inline">Carrinho</span>
            <span className="tabular-nums font-semibold text-[#f5e6a8]">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-sm border border-[#d4af37]/30 bg-[#3e2615]/70 text-[#f3e9d2] transition-colors hover:border-[#d4af37] lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4af37]"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Compact Mobile Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Navegação móvel"
          className="border-t border-[#d4af37]/20 bg-[#24150c] px-4 py-4 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            <a
              href="#inicio"
              onClick={handleHome}
              className="rounded-sm px-3 py-2.5 text-base font-medium text-[#f3e9d2] hover:bg-[#3e2615] hover:text-[#f5e6a8]"
            >
              Início
            </a>
            <a
              href="#apresentacao"
              onClick={handlePresentation}
              className="rounded-sm px-3 py-2.5 text-base font-medium text-[#f3e9d2] hover:bg-[#3e2615] hover:text-[#f5e6a8]"
            >
              Apresentação do Ateliê
            </a>
            <a
              href="#pinturas"
              onClick={(e) => handleCategory(e, 'pintura')}
              className="rounded-sm px-3 py-2.5 text-base font-medium text-[#f3e9d2] hover:bg-[#3e2615] hover:text-[#f5e6a8]"
            >
              Pinturas a Óleo
            </a>
            <a
              href="#decoupage"
              onClick={(e) => handleCategory(e, 'decoupage')}
              className="rounded-sm px-3 py-2.5 text-base font-medium text-[#f3e9d2] hover:bg-[#3e2615] hover:text-[#f5e6a8]"
            >
              Caixas em Decoupage
            </a>
            <a
              href="#contato"
              onClick={handleContact}
              className="rounded-sm px-3 py-2.5 text-base font-medium text-[#f3e9d2] hover:bg-[#3e2615] hover:text-[#f5e6a8]"
            >
              Contato
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
