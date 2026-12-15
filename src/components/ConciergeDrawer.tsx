import React, { useEffect } from 'react';
import { X, Clock, MapPin, ShieldCheck, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { KITCHEN_LOCATIONS, formatBRL } from '../utils/catalogLogic';

export function ConciergeDrawer() {
  const { conciergeOpen, setConciergeOpen, navigate, orders } = useStore();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && conciergeOpen) setConciergeOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [conciergeOpen, setConciergeOpen]);

  if (!conciergeOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Central da Cozinha Ember & Bun"
    >
      <div
        className="fixed inset-0 bg-black/65"
        onClick={() => setConciergeOpen(false)}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md bg-[#110E09] border border-[rgba(246,238,220,0.18)] rounded-2xl overflow-hidden shadow-2xl">
        <div className="px-6 py-5 bg-[#18140E] border-b border-[rgba(246,238,220,0.12)] flex items-center justify-between">
          <div>
            <p className="font-sans-ui text-[11px] font-semibold tracking-[0.16em] uppercase text-[#E3B23C] m-0">
              Central da Cozinha
            </p>
            <h2 className="font-display text-2xl text-[#F6EEDC] mt-1 mb-0">
              Atendimento Ember &amp; Bun
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setConciergeOpen(false)}
            aria-label="Fechar central da cozinha"
            className="w-9 h-9 rounded-full border border-[rgba(246,238,220,0.2)] flex items-center justify-center text-[#F6EEDC] hover:border-[#E3B23C] hover:text-[#E3B23C] cursor-pointer bg-transparent"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-5 max-h-[70vh] overflow-y-auto">
          {orders.length > 0 && (
            <div className="p-4 rounded-xl bg-[#18140E] border border-[#E3B23C]/40">
              <div className="font-sans-ui text-[11px] font-semibold tracking-[0.14em] uppercase text-[#E3B23C]">
                Pedido Recente
              </div>
              <div className="font-display text-lg text-[#F6EEDC] mt-1">
                Pedido #{orders[0].orderNumber} · {orders[0].kitchenName}
              </div>
              <div className="font-sans-ui text-xs text-[#F6EEDC]/70 mt-1 tabular-nums">
                {orders[0].fulfillment === 'pickup' ? 'Janela de Retirada' : 'Entrega'}:{' '}
                {orders[0].pickupWindow} · Total {formatBRL(orders[0].total)}
              </div>
            </div>
          )}

          <div>
            <h3 className="font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase text-[#F6EEDC]/70 mb-3">
              Cozinhas Ativas &amp; Tempo de Preparo
            </h3>
            <div className="flex flex-col gap-3">
              {KITCHEN_LOCATIONS.map((loc) => (
                <div
                  key={loc.id}
                  className="p-3.5 rounded-xl bg-[#18140E] border border-[rgba(246,238,220,0.1)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-base text-[#F6EEDC]">{loc.name}</span>
                    <span className="font-sans-ui text-xs text-[#E3B23C] tabular-nums">
                      {loc.prepWait}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-sans-ui text-[#F6EEDC]/65 mt-1">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span>{loc.address}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-sans-ui text-[#F6EEDC]/65 mt-1">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>{loc.hours}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#18140E] border border-[rgba(246,238,220,0.1)] flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#E3B23C] shrink-0 mt-0.5" />
            <div className="font-sans-ui text-xs text-[#F6EEDC]/75 leading-relaxed">
              Pão de batata sem glúten e fatias de cheddar vegano são preparados em chapa dedicada
              mediante solicitação nas observações do item.
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setConciergeOpen(false);
                navigate('/3d-lab');
              }}
              className="py-3 px-4 rounded-full border border-[#E3B23C] text-[#E3B23C] font-sans-ui text-xs font-semibold tracking-[0.12em] uppercase hover:bg-[#E3B23C] hover:text-[#17130F] transition-colors cursor-pointer bg-transparent"
            >
              Atelier 3D
            </button>
            <button
              type="button"
              onClick={() => {
                setConciergeOpen(false);
                navigate('/locations');
              }}
              className="py-3 px-4 rounded-full bg-[#E3B23C] text-[#17130F] font-sans-ui text-xs font-semibold tracking-[0.12em] uppercase hover:bg-[#f0c252] transition-colors cursor-pointer border-0 flex items-center justify-center gap-1.5"
            >
              Eventos
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
