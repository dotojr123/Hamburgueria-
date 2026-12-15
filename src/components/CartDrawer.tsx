import React, { useEffect } from 'react';
import { X, Plus, Minus, Trash2, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { FREE_DELIVERY_THRESHOLD, formatBRL } from '../utils/catalogLogic';

const PATTY_PT: Record<string, string> = {
  Single: 'Simples',
  Double: 'Duplo',
  Triple: 'Triplo',
};

export function CartDrawer() {
  const {
    cart,
    cartSummary,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQty,
    removeFromCart,
    navigate,
  } = useStore();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && cartDrawerOpen) setCartDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cartDrawerOpen, setCartDrawerOpen]);

  if (!cartDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Sacola de pedidos">
      <div
        className="fixed inset-0 bg-black/70"
        onClick={() => setCartDrawerOpen(false)}
        aria-hidden="true"
      />
      <aside className="relative z-10 w-full max-w-[440px] h-full bg-[#110E09] border-l border-[rgba(246,238,220,0.14)] flex flex-col">
        <div className="flex items-center justify-between px-6 py-5 border-b border-[rgba(246,238,220,0.12)]">
          <div>
            <h2 className="font-display text-2xl text-[#F6EEDC] m-0">Sua Sacola</h2>
            <p className="font-sans-ui text-xs tracking-[0.14em] uppercase text-[#E3B23C] mt-1 mb-0 tabular-nums">
              {cartSummary.itemCount} {cartSummary.itemCount === 1 ? 'item' : 'itens'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            aria-label="Fechar sacola de pedidos"
            className="w-10 h-10 flex items-center justify-center rounded-full border border-[rgba(246,238,220,0.2)] text-[#F6EEDC] hover:border-[#E3B23C] hover:text-[#E3B23C] transition-colors cursor-pointer bg-transparent"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progresso de entrega grátis */}
        {cart.length > 0 && (
          <div className="px-6 py-3 bg-[#18140E] border-b border-[rgba(246,238,220,0.08)]">
            <p className="font-sans-ui text-xs text-[#F6EEDC]/80 m-0 tabular-nums">
              {cartSummary.freeDeliveryRemaining > 0
                ? `Adicione mais ${formatBRL(cartSummary.freeDeliveryRemaining)} para ganhar entrega grátis (acima de ${formatBRL(FREE_DELIVERY_THRESHOLD)}).`
                : 'Seu pedido já garantiu entrega local gratuita.'}
            </p>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <p className="font-display text-2xl text-[#F6EEDC] mb-2">Sua sacola está vazia</p>
              <p className="font-sans-ui text-sm text-[#F6EEDC]/65 max-w-xs mb-6">
                Comece escolhendo um de nossos smash burgers na chapa a 260°C, fritas com alecrim ou milkshakes artesanais.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/burgers');
                }}
                className="px-6 py-3 rounded-full bg-[#E3B23C] text-[#17130F] font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#f0c252] transition-colors cursor-pointer border-0"
              >
                Ver Burgers
              </button>
            </div>
          ) : (
            <ul className="list-none p-0 m-0 flex flex-col gap-5">
              {cart.map((item) => (
                <li
                  key={item.cartKey}
                  className="flex gap-4 pb-5 border-b border-[rgba(246,238,220,0.1)]"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 object-cover rounded-lg bg-[#18140E] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-lg text-[#F6EEDC] m-0 leading-tight">
                        {item.name}
                      </h3>
                      <span className="font-sans-ui text-sm font-semibold text-[#E3B23C] tabular-nums shrink-0">
                        {formatBRL(item.basePrice * item.quantity)}
                      </span>
                    </div>
                    <p className="font-sans-ui text-xs text-[#F6EEDC]/60 mt-1 mb-0">
                      {[
                        item.pattyCount ? PATTY_PT[item.pattyCount] : undefined,
                        item.sizeLabel,
                        ...item.addons.map((a) => a.name),
                      ]
                        .filter(Boolean)
                        .join(' · ') || 'Montagem da Casa'}
                    </p>
                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center border border-[rgba(246,238,220,0.2)] rounded-full">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.cartKey, -1)}
                          aria-label={`Diminuir quantidade de ${item.name}`}
                          className="w-8 h-8 flex items-center justify-center text-[#F6EEDC] hover:text-[#E3B23C] bg-transparent border-0 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2 font-sans-ui text-xs font-semibold tabular-nums text-[#F6EEDC]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.cartKey, 1)}
                          aria-label={`Aumentar quantidade de ${item.name}`}
                          className="w-8 h-8 flex items-center justify-center text-[#F6EEDC] hover:text-[#E3B23C] bg-transparent border-0 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.cartKey)}
                        aria-label={`Remover ${item.name} da sacola`}
                        className="p-1.5 text-[#F6EEDC]/50 hover:text-[#E3B23C] bg-transparent border-0 cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-6 border-t border-[rgba(246,238,220,0.14)] bg-[#18140E]">
            <div className="flex items-center justify-between mb-4">
              <span className="font-sans-ui text-xs tracking-[0.14em] uppercase text-[#F6EEDC]/70">
                Subtotal
              </span>
              <span className="font-display text-2xl text-[#F6EEDC] tabular-nums">
                {formatBRL(cartSummary.subtotal)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setCartDrawerOpen(false);
                navigate('/order');
              }}
              className="w-full py-3.5 px-6 rounded-full bg-[#E3B23C] text-[#17130F] font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#f0c252] transition-colors cursor-pointer border-0 flex items-center justify-center gap-2"
            >
              Finalizar Pedido
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
