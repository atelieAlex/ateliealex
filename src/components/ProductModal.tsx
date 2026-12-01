import {useEffect, useState} from 'react';
import {CheckCircle2, Clock, Lock, ShoppingBag, X} from 'lucide-react';
import {
  formatCurrencyBRL,
  WHATSAPP_NUMBER,
  type EffectiveProductStatus,
  type Product,
} from '../data/products';
import {ArtworkFrame} from './ArtworkFrame';
import {WhatsAppIcon} from './WhatsAppIcon';

interface ProductModalProps {
  product: Product | null;
  effectiveStatus: EffectiveProductStatus | null;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
  onRemoveFromCart: (productId: string) => void;
}

export function ProductModal({
  product,
  effectiveStatus,
  onClose,
  onAddToCart,
  onRemoveFromCart,
}: ProductModalProps) {
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);

  useEffect(() => {
    setSelectedPhotoIndex(0);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [product, onClose]);

  if (!product || !effectiveStatus) return null;

  const isSold = effectiveStatus === 'vendido';
  const isReserved = effectiveStatus === 'reservado';
  const isCommission = effectiveStatus === 'sob_encomenda';

  const photos =
    product.fotos && product.fotos.length > 0
      ? product.fotos
      : product.imagem
        ? [product.imagem]
        : [];
  const activePhoto = photos[selectedPhotoIndex] ?? product.imagem;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-product-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#120a05]/85 p-4 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto border border-[#d4af37]/40 bg-[#2b1a10] shadow-[0_28px_70px_-12px_rgba(0,0,0,0.95)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar detalhes da obra"
          className="absolute top-4 right-4 z-10 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-sm border border-[#d4af37]/35 bg-[#24150c]/90 text-[#f3e9d2] transition-colors hover:border-[#f5e6a8] hover:text-[#f5e6a8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4af37]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Artwork Viewer + Multi-photo thumbnails */}
          <div className="flex flex-col items-center justify-center gap-4 bg-[#21130b] p-6 sm:p-8 lg:col-span-6">
            <ArtworkFrame
              product={product}
              effectiveStatus={effectiveStatus}
              imageSrcOverride={activePhoto}
              className="w-full max-w-md"
              imageClassName="aspect-[4/3]"
              priority
            />

            {photos.length > 1 && (
              <div className="flex flex-wrap items-center justify-center gap-2">
                {photos.map((photoUrl, idx) => (
                  <button
                    key={`${photoUrl.slice(0, 24)}-${idx}`}
                    type="button"
                    onClick={() => setSelectedPhotoIndex(idx)}
                    aria-label={`Visualizar foto ${idx + 1}`}
                    className={`h-14 w-16 cursor-pointer overflow-hidden border transition-all ${
                      selectedPhotoIndex === idx
                        ? 'border-[#f5e6a8] ring-1 ring-[#d4af37]'
                        : 'border-[#d4af37]/30 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={photoUrl}
                      alt={`${product.nome} — miniatura ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Accession Details */}
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 pr-10">
                <span className="text-xs font-medium tracking-[0.18em] uppercase text-[#d4af37]">
                  {product.categoria === 'pintura' ? 'Pintura a Óleo' : 'Caixa em Decoupage'}
                </span>

                {isSold ? (
                  <span className="inline-flex items-center gap-1.5 border border-[#9b3b42]/70 bg-[#4b161b]/90 px-2.5 py-1 text-[11px] font-medium tracking-[0.14em] uppercase text-[#f3d2d4]">
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    <span>Vendido</span>
                  </span>
                ) : isReserved || isCommission ? (
                  <span className="inline-flex items-center gap-1.5 border border-[#d4af37]/75 bg-[#4a3216]/95 px-2.5 py-1 text-[11px] font-medium tracking-[0.14em] uppercase text-[#f5e6a8]">
                    <Clock className="h-3 w-3 text-[#d4af37]" aria-hidden="true" />
                    <span>{isCommission ? 'Sob Encomenda' : 'Reservado no Carrinho'}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 border border-[#96a65a]/65 bg-[#333c1b]/85 px-2.5 py-1 text-[11px] font-medium tracking-[0.14em] uppercase text-[#dce6b3]">
                    <CheckCircle2 className="h-3 w-3 text-[#b8c87a]" aria-hidden="true" />
                    <span>Disponível</span>
                  </span>
                )}
              </div>

              <h2
                id="modal-product-title"
                className="font-serif-display mt-3 text-3xl font-semibold leading-tight text-[#f3e9d2]"
              >
                {product.nome}
              </h2>

              <p className="font-serif-display tabular-nums mt-2 text-3xl font-semibold text-[#f5e6a8]">
                {formatCurrencyBRL(product.preco)}
              </p>

              <p className="mt-4 text-sm leading-relaxed text-[#cbbca0]">{product.descricao}</p>

              {/* Museum Specification Grid */}
              <dl className="mt-6 divide-y divide-[#d4af37]/15 border-y border-[#d4af37]/20 text-sm">
                <div className="grid grid-cols-3 gap-3 py-3">
                  <dt className="text-xs font-medium tracking-wider uppercase text-[#cbbca0]">
                    Medidas
                  </dt>
                  <dd className="col-span-2 tabular-nums font-medium text-[#f3e9d2]">
                    {product.dimensoes}
                  </dd>
                </div>
                <div className="grid grid-cols-3 gap-3 py-3">
                  <dt className="text-xs font-medium tracking-wider uppercase text-[#cbbca0]">
                    Técnica
                  </dt>
                  <dd className="col-span-2 text-[#f3e9d2]">{product.tecnica}</dd>
                </div>
                <div className="grid grid-cols-3 gap-3 py-3">
                  <dt className="text-xs font-medium tracking-wider uppercase text-[#cbbca0]">
                    Materiais
                  </dt>
                  <dd className="col-span-2 text-[#cbbca0]">{product.materiais}</dd>
                </div>
              </dl>
            </div>

            {/* Action Area */}
            <div className="mt-6 flex flex-col gap-3">
              {isSold ? (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="inline-flex h-12 w-full cursor-not-allowed items-center justify-center rounded-sm border border-[#9b3b42]/45 bg-[#3d191c]/60 px-6 text-sm font-medium text-[#cbbca0]/70"
                >
                  Peça Única Vendida
                </button>
              ) : isReserved ? (
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => onRemoveFromCart(product.id)}
                    className="inline-flex h-12 flex-1 cursor-pointer items-center justify-center rounded-sm border border-[#d4af37]/45 bg-[#3e2615] px-5 text-sm font-medium text-[#f3e9d2] transition-colors hover:border-[#f5e6a8] hover:bg-[#5a3a22]"
                  >
                    Liberar Reserva
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="btn-gold inline-flex h-12 flex-1 cursor-pointer items-center justify-center rounded-sm px-5 text-sm font-semibold"
                  >
                    Continuar Explorando
                  </button>
                </div>
              ) : isCommission ? (
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                    `Olá, Alex! Gostaria de encomendar a peça "${product.nome}" (${formatCurrencyBRL(product.preco)}).`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gold inline-flex h-12 w-full items-center justify-center gap-2 rounded-sm px-6 text-sm font-semibold tracking-wide"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>Solicitar sob encomenda via WhatsApp</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onAddToCart(product)}
                  className="btn-gold inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-sm px-6 text-sm font-semibold tracking-wide focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5e6a8]"
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  <span>Adicionar ao carrinho</span>
                </button>
              )}

              <p className="text-center text-xs text-[#cbbca0]/80">
                Cada criação do Ateliê Alex é uma peça única assinada pela artista.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
