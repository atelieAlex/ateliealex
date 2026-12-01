import {CheckCircle2, Clock, EyeOff, Lock, Settings, ShoppingBag} from 'lucide-react';
import {
  formatCurrencyBRL,
  WHATSAPP_NUMBER,
  type EffectiveProductStatus,
  type Product,
  type ProductCategory,
} from '../data/products';
import {ArtworkFrame} from './ArtworkFrame';

export type CategoryFilter = 'todas' | ProductCategory;
export type StatusFilter = 'todos' | 'disponivel' | 'vendido';

interface GallerySectionProps {
  products: Product[];
  cartIds: Set<string>;
  categoryFilter: CategoryFilter;
  statusFilter: StatusFilter;
  onCategoryFilterChange: (filter: CategoryFilter) => void;
  onStatusFilterChange: (filter: StatusFilter) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onOpenAdmin: () => void;
}

function StatusStamp({status}: {status: EffectiveProductStatus}) {
  if (status === 'vendido') {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border border-[#9b3b42]/70 bg-[#4b161b]/90 px-2.5 py-1 text-[11px] font-medium tracking-[0.14em] uppercase text-[#f3d2d4]">
        <Lock className="h-3 w-3" aria-hidden="true" />
        <span>Vendido</span>
      </span>
    );
  }

  if (status === 'rascunho') {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border border-[#cbbca0]/40 bg-[#2b1a10]/90 px-2.5 py-1 text-[11px] font-medium tracking-[0.14em] uppercase text-[#cbbca0]">
        <EyeOff className="h-3 w-3" aria-hidden="true" />
        <span>Rascunho</span>
      </span>
    );
  }

  if (status === 'reservado' || status === 'sob_encomenda') {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border border-[#d4af37]/75 bg-[#4a3216]/95 px-2.5 py-1 text-[11px] font-medium tracking-[0.14em] uppercase text-[#f5e6a8]">
        <Clock className="h-3 w-3 text-[#d4af37]" aria-hidden="true" />
        <span>{status === 'sob_encomenda' ? 'Sob Encomenda' : 'Reservado'}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border border-[#96a65a]/65 bg-[#333c1b]/85 px-2.5 py-1 text-[11px] font-medium tracking-[0.14em] uppercase text-[#dce6b3]">
      <CheckCircle2 className="h-3 w-3 text-[#b8c87a]" aria-hidden="true" />
      <span>Disponível</span>
    </span>
  );
}

interface ProductCardProps {
  product: Product;
  effectiveStatus: EffectiveProductStatus;
  onSelect: () => void;
  onAddToCart: () => void;
}

function ProductCard({product, effectiveStatus, onSelect, onAddToCart}: ProductCardProps) {
  const isSold = effectiveStatus === 'vendido';
  const isReserved = effectiveStatus === 'reservado';
  const isCommission = effectiveStatus === 'sob_encomenda';

  return (
    <article className="group flex flex-col border border-[#d4af37]/20 bg-[#352013]/80 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#d4af37]/50 hover:shadow-[0_18px_38px_-16px_rgba(0,0,0,0.85)]">
      {/* Framed Artwork Clickable Area */}
      <button
        type="button"
        onClick={onSelect}
        aria-label={`Ver detalhes de ${product.nome}`}
        className="relative block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d4af37]"
      >
        <ArtworkFrame
          product={product}
          effectiveStatus={effectiveStatus}
          className="w-full"
          imageClassName={`aspect-[4/3] ${!isSold ? 'group-hover:scale-[1.03]' : ''}`}
        />

        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#cbbca0]">
            {product.categoria === 'pintura' ? 'Pintura a Óleo' : 'Caixa em Decoupage'}
          </span>
          <StatusStamp status={effectiveStatus} />
        </div>
      </button>

      {/* Card Title & Specs */}
      <div className="mt-3 flex flex-1 flex-col">
        <button
          type="button"
          onClick={onSelect}
          className="cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4af37]"
        >
          <h3 className="font-serif-display text-xl font-semibold leading-snug text-[#f3e9d2] transition-colors group-hover:text-[#f5e6a8]">
            {product.nome}
          </h3>
        </button>

        <p className="mt-1.5 mb-5 text-xs leading-relaxed text-[#cbbca0]">
          <span>{product.tecnica}</span>
          <span aria-hidden="true" className="mx-1.5 text-[#d4af37]">
            ·
          </span>
          <span className="tabular-nums">{product.dimensoes}</span>
        </p>

        {/* Price & Action Baseline */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#d4af37]/15 pt-4">
          <p className="font-serif-display tabular-nums text-2xl font-semibold text-[#f5e6a8]">
            {formatCurrencyBRL(product.preco)}
          </p>

          {isSold ? (
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="inline-flex h-10 shrink-0 cursor-not-allowed items-center whitespace-nowrap rounded-sm border border-[#9b3b42]/40 bg-[#3d191c]/55 px-4 text-xs font-medium tracking-wide text-[#cbbca0]/65"
            >
              Obra Vendida
            </button>
          ) : isReserved ? (
            <button
              type="button"
              onClick={onSelect}
              className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-sm border border-[#d4af37]/60 bg-[#4b3317] px-4 text-xs font-semibold tracking-wide text-[#f5e6a8] transition-colors hover:bg-[#5a3d1c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4af37]"
            >
              <Clock className="h-3.5 w-3.5 text-[#d4af37]" aria-hidden="true" />
              <span>Reservado</span>
            </button>
          ) : isCommission ? (
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                `Olá, Alex! Gostaria de encomendar a peça "${product.nome}" (${formatCurrencyBRL(product.preco)}).`,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm border border-[#d4af37]/65 bg-[#4a3216] px-4 text-xs font-semibold tracking-wide text-[#f5e6a8] transition-colors hover:bg-[#5a3d1c]"
            >
              <Clock className="h-3.5 w-3.5 text-[#d4af37]" aria-hidden="true" />
              <span>Encomendar</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={onAddToCart}
              className="btn-gold inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-sm px-4 text-xs font-semibold tracking-wide focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5e6a8]"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Adicionar</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export function GallerySection({
  products,
  cartIds,
  categoryFilter,
  statusFilter,
  onCategoryFilterChange,
  onStatusFilterChange,
  onSelectProduct,
  onAddToCart,
  onOpenAdmin,
}: GallerySectionProps) {
  const getEffectiveStatus = (product: Product): EffectiveProductStatus => {
    if (product.status === 'vendido') return 'vendido';
    if (product.status === 'rascunho') return 'rascunho';
    if (product.status === 'sob_encomenda') return 'sob_encomenda';
    if (cartIds.has(product.id)) return 'reservado';
    return 'disponivel';
  };

  const matchesStatus = (product: Product): boolean => {
    const effective = getEffectiveStatus(product);
    if (effective === 'rascunho') return false;
    if (statusFilter === 'todos') return true;
    if (statusFilter === 'disponivel') {
      return effective === 'disponivel' || effective === 'sob_encomenda';
    }
    return effective === 'vendido';
  };

  const oilPaintings = products.filter(
    (item) =>
      item.categoria === 'pintura' &&
      (categoryFilter === 'todas' || categoryFilter === 'pintura') &&
      matchesStatus(item),
  );

  const decoupageBoxes = products.filter(
    (item) =>
      item.categoria === 'decoupage' &&
      (categoryFilter === 'todas' || categoryFilter === 'decoupage') &&
      matchesStatus(item),
  );

  const showPaintingsSection = categoryFilter === 'todas' || categoryFilter === 'pintura';
  const showDecoupageSection = categoryFilter === 'todas' || categoryFilter === 'decoupage';
  const totalVisible = oilPaintings.length + decoupageBoxes.length;

  return (
    <section id="galeria" className="border-b border-[#d4af37]/20 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading & Dual Filter Toolbar */}
        <div className="flex flex-col gap-6 border-b border-[#d4af37]/20 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#d4af37]">
              Acervo do Ateliê
            </p>
            <h2
              className="font-serif-display mt-2 text-3xl font-semibold text-[#f3e9d2] sm:text-4xl"
              style={{textWrap: 'balance'}}
            >
              Galeria de Obras &amp; Peças Exclusivas
            </h2>
          </div>

          {/* Interactive Filter Controls + Admin Entry */}
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            {/* Category Filter */}
            <div
              role="group"
              aria-label="Filtrar por categoria"
              className="inline-flex items-center border border-[#d4af37]/30 bg-[#23140b] p-1"
            >
              {(
                [
                  {id: 'todas', label: 'Todas'},
                  {id: 'pintura', label: 'Pinturas'},
                  {id: 'decoupage', label: 'Decoupage'},
                ] as const
              ).map((tab) => {
                const active = categoryFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onCategoryFilterChange(tab.id)}
                    aria-pressed={active}
                    className={`h-9 shrink-0 cursor-pointer whitespace-nowrap px-3.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#d4af37] ${
                      active
                        ? 'bg-[#5a3a22] text-[#f5e6a8] shadow-sm'
                        : 'text-[#cbbca0] hover:text-[#f3e9d2]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Status Filter */}
            <div
              role="group"
              aria-label="Filtrar por disponibilidade"
              className="inline-flex items-center border border-[#d4af37]/30 bg-[#23140b] p-1"
            >
              {(
                [
                  {id: 'todos', label: 'Todos'},
                  {id: 'disponivel', label: 'Disponível'},
                  {id: 'vendido', label: 'Vendido'},
                ] as const
              ).map((tab) => {
                const active = statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onStatusFilterChange(tab.id)}
                    aria-pressed={active}
                    className={`h-9 shrink-0 cursor-pointer whitespace-nowrap px-3.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#d4af37] ${
                      active
                        ? 'bg-[#5a3a22] text-[#f5e6a8] shadow-sm'
                        : 'text-[#cbbca0] hover:text-[#f3e9d2]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap border border-[#d4af37]/40 bg-[#352013] px-3.5 text-xs font-medium text-[#f5e6a8] transition-colors hover:border-[#f5e6a8] hover:bg-[#4c2f1a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4af37]"
            >
              <Settings className="h-3.5 w-3.5 text-[#d4af37]" aria-hidden="true" />
              <span>Painel Admin</span>
            </button>
          </div>
        </div>

        {/* Empty State */}
        {totalVisible === 0 && (
          <div className="my-14 border border-[#d4af37]/25 bg-[#352013]/60 px-6 py-12 text-center">
            <p className="font-serif-display text-2xl text-[#f3e9d2]">
              Nenhuma obra corresponde aos filtros selecionados.
            </p>
            <p className="mt-2 text-sm text-[#cbbca0]">
              Explore todas as categorias ou redefina a disponibilidade para visualizar o acervo completo.
            </p>
            <button
              type="button"
              onClick={() => {
                onCategoryFilterChange('todas');
                onStatusFilterChange('todos');
              }}
              className="btn-gold mt-6 inline-flex h-10 cursor-pointer items-center rounded-sm px-5 text-xs font-semibold tracking-wide"
            >
              Limpar filtros
            </button>
          </div>
        )}

        {/* 1. Galeria de Pinturas a Óleo */}
        {showPaintingsSection && oilPaintings.length > 0 && (
          <div id="pinturas" className="pt-12">
            <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <h3 className="font-serif-display text-2xl font-semibold text-[#f5e6a8] sm:text-3xl">
                  Pinturas a Óleo
                </h3>
                <p className="mt-1 text-sm text-[#cbbca0]">
                  Telas autorais em linho e algodão com pigmentos finos, espátula e veladuras clássicas.
                </p>
              </div>
              <span className="tabular-nums text-xs tracking-widest uppercase text-[#cbbca0]">
                {oilPaintings.length} {oilPaintings.length === 1 ? 'obra' : 'obras'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {oilPaintings.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  effectiveStatus={getEffectiveStatus(product)}
                  onSelect={() => onSelectProduct(product)}
                  onAddToCart={() => onAddToCart(product)}
                />
              ))}
            </div>
          </div>
        )}

        {/* 2. Galeria de Caixas em Decoupage */}
        {showDecoupageSection && decoupageBoxes.length > 0 && (
          <div
            id="decoupage"
            className={`${
              showPaintingsSection && oilPaintings.length > 0
                ? 'mt-16 border-t border-[#d4af37]/20 pt-14'
                : 'pt-12'
            }`}
          >
            <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <h3 className="font-serif-display text-2xl font-semibold text-[#f5e6a8] sm:text-3xl">
                  Caixas em Decoupage
                </h3>
                <p className="mt-1 text-sm text-[#cbbca0]">
                  Madeira maciça, gravuras clássicas, folha de ouro e ferragens em latão envelhecido.
                </p>
              </div>
              <span className="tabular-nums text-xs tracking-widest uppercase text-[#cbbca0]">
                {decoupageBoxes.length} {decoupageBoxes.length === 1 ? 'peça' : 'peças'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {decoupageBoxes.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  effectiveStatus={getEffectiveStatus(product)}
                  onSelect={() => onSelectProduct(product)}
                  onAddToCart={() => onAddToCart(product)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
