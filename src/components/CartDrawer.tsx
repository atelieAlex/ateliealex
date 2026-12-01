import {useEffect, useState} from 'react';
import {Palette, ShoppingBag, Trash2, X} from 'lucide-react';
import {formatCurrencyBRL, WHATSAPP_NUMBER, type Product} from '../data/products';
import {WhatsAppIcon} from './WhatsAppIcon';

interface CartDrawerProps {
  isOpen: boolean;
  items: Product[];
  onClose: () => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [checkoutInitiated, setCheckoutInitiated] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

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
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const total = items.reduce((sum, item) => sum + item.preco, 0);

  const buildWhatsAppUrl = () => {
    const greeting = customerName.trim()
      ? `Olá, Alex! Me chamo ${customerName.trim()} e gostaria de finalizar a aquisição das seguintes peças únicas do Ateliê Alex:`
      : 'Olá, Alex! Gostaria de finalizar a aquisição das seguintes peças únicas do Ateliê Alex:';

    const lines = items.map(
      (item, idx) =>
        `${idx + 1}. *${item.nome}* (${item.categoria === 'pintura' ? 'Pintura a Óleo' : 'Caixa em Decoupage'} · ${item.dimensoes}) — ${formatCurrencyBRL(item.preco)}`,
    );

    const footer = `\n*Total do pedido:* ${formatCurrencyBRL(total)}\n\nAguardo instruções de envio e pagamento. Obrigado(a)!`;
    const message = [greeting, '', ...lines, footer].join('\n');

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-[#120a05]/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col border-l border-[#d4af37]/35 bg-[#24150c] shadow-[-20px_0_60px_rgba(0,0,0,0.85)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#d4af37]/20 px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#d4af37]" aria-hidden="true" />
            <h2
              id="cart-drawer-title"
              className="font-serif-display text-2xl font-semibold text-[#f3e9d2]"
            >
              Seu Carrinho{' '}
              <span className="tabular-nums text-lg text-[#d4af37]">({items.length})</span>
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar carrinho"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-sm border border-[#d4af37]/30 bg-[#352013] text-[#f3e9d2] transition-colors hover:border-[#f5e6a8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4af37]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cart Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center border border-[#d4af37]/30 bg-[#352013]">
                <ShoppingBag className="h-7 w-7 text-[#d4af37]/75" aria-hidden="true" />
              </div>
              <p className="font-serif-display mt-5 text-2xl text-[#f3e9d2]">
                Seu carrinho está vazio
              </p>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#cbbca0]">
                Explore a galeria e reserve obras únicas em óleo ou caixas artesanais em decoupage.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="btn-gold mt-6 inline-flex h-11 cursor-pointer items-center rounded-sm px-6 text-xs font-semibold tracking-wide"
              >
                Explorar Acervo
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="border-b border-[#d4af37]/15 pb-3 text-xs leading-relaxed text-[#cbbca0]">
                Peças únicas: os itens abaixo permanecem marcados como{' '}
                <strong className="font-semibold text-[#f5e6a8]">Reservado</strong> enquanto
                estiverem no seu carrinho.
              </p>

              <ul className="divide-y divide-[#d4af37]/15">
                {items.map((item) => (
                  <li key={item.id} className="flex gap-4 py-4">
                    {/* Miniature Thumbnail */}
                    <div className="h-20 w-24 shrink-0 overflow-hidden border border-[#d4af37]/45 bg-[#1d1109]">
                      {item.imagem ? (
                        <img
                          src={item.imagem}
                          alt={item.alt}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-[#352013]">
                          <Palette className="h-6 w-6 text-[#d4af37]" aria-hidden="true" />
                        </div>
                      )}
                    </div>

                    {/* Item Details */}
                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <p className="text-[11px] tracking-wider uppercase text-[#d4af37]">
                          {item.categoria === 'pintura' ? 'Pintura a Óleo' : 'Decoupage'}
                        </p>
                        <h3 className="font-serif-display text-lg font-semibold leading-snug text-[#f3e9d2]">
                          {item.nome}
                        </h3>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span className="tabular-nums text-sm font-semibold text-[#f5e6a8]">
                          {formatCurrencyBRL(item.preco)}
                        </span>

                        <button
                          type="button"
                          onClick={() => {
                            onRemoveItem(item.id);
                            setCheckoutInitiated(false);
                          }}
                          aria-label={`Remover ${item.nome} do carrinho`}
                          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-sm px-2 text-xs text-[#cbbca0] transition-colors hover:bg-[#4b161b]/70 hover:text-[#f3d2d4] focus-visible:outline-2 focus-visible:outline-[#d4af37]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Remover</span>
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Drawer Footer / Checkout */}
        {items.length > 0 && (
          <div className="border-t border-[#d4af37]/25 bg-[#20120a] px-6 py-5">
            <div className="mb-4">
              <label
                htmlFor="cart-customer-name"
                className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
              >
                Seu nome (opcional para o atendimento)
              </label>
              <input
                id="cart-customer-name"
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Ex.: Mariana Souza"
                className="mt-1.5 h-10 w-full rounded-sm border border-[#d4af37]/30 bg-[#2b1a10] px-3 text-sm text-[#f3e9d2] placeholder:text-[#cbbca0]/45 focus:border-[#d4af37] focus:outline-none"
              />
            </div>

            <div className="mb-4 flex items-baseline justify-between border-t border-[#d4af37]/15 pt-4">
              <span className="text-sm font-medium text-[#cbbca0]">Total do pedido</span>
              <span className="font-serif-display tabular-nums text-2xl font-semibold text-[#f5e6a8]">
                {formatCurrencyBRL(total)}
              </span>
            </div>

            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                setCheckoutInitiated(true);
                void fetch('/api/orders', {
                  method: 'POST',
                  headers: {'Content-Type': 'application/json'},
                  body: JSON.stringify({
                    customerName: customerName.trim(),
                    productIds: items.map((item) => item.id),
                  }),
                }).catch(() => {
                  // Do not block WhatsApp navigation if logging fails
                });
              }}
              className="btn-gold inline-flex h-12 w-full items-center justify-center gap-2 rounded-sm px-6 text-sm font-semibold tracking-wide focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5e6a8]"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>Finalizar pedido via WhatsApp</span>
            </a>

            {checkoutInitiated && (
              <p className="mt-3 text-center text-xs leading-relaxed text-[#dce6b3]">
                Resumo enviado para o WhatsApp. Suas peças seguem reservadas nesta sessão até a
                confirmação.
              </p>
            )}

            <button
              type="button"
              onClick={() => {
                onClearCart();
                setCheckoutInitiated(false);
              }}
              className="mt-2.5 w-full cursor-pointer py-1.5 text-center text-xs text-[#cbbca0] underline-offset-4 hover:text-[#f3e9d2] hover:underline"
            >
              Limpar reservas do carrinho
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
