import React, { useEffect } from 'react';
import { X, ArrowRight, Box, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const NAV_ITEMS = [
  { label: 'História Interativa', sub: 'Experiência cinematográfica em scroll', to: '/' },
  { label: 'Burgers Especiais', sub: 'Seis criações da casa', to: '/burgers' },
  { label: 'Atelier Burger 3D', sub: 'Inspetor em tempo real Three.js', to: '/3d-lab' },
  { label: 'Porções & Fritas', sub: 'Alecrim, flor de sal e picles', to: '/sides' },
  { label: 'Bebidas Artesanais', sub: 'Milkshakes e colas defumadas', to: '/drinks' },
  { label: 'Nossa Arte', sub: 'Carne maturada e chapa a 260°C', to: '/craft' },
  { label: 'Unidades & Eventos', sub: 'Cozinhas, horários e catering', to: '/locations' },
  { label: 'Pedido & Checkout', sub: 'Retirada expressa e entrega', to: '/order' },
  { label: 'Portfólio & Docs Vercel', sub: 'IAgencia & Roberto Oliveira', to: '/portfolio' },
];

export function NavDrawer() {
  const { navDrawerOpen, setNavDrawerOpen, navigate, path, cartSummary, setCartDrawerOpen, setSearchModalOpen } =
    useStore();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && navDrawerOpen) setNavDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navDrawerOpen, setNavDrawerOpen]);

  if (!navDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Menu do site">
      <div
        className="fixed inset-0 bg-black/70"
        onClick={() => setNavDrawerOpen(false)}
        aria-hidden="true"
      />
      <aside className="relative z-10 w-full max-w-[420px] h-full bg-[#110E09] border-r border-[rgba(246,238,220,0.14)] flex flex-col justify-between overflow-y-auto p-7">
        <div>
          <div className="flex items-center justify-between pb-6 border-b border-[rgba(246,238,220,0.12)]">
            <span className="font-display text-2xl tracking-wide text-[#F6EEDC]">
              EMBER &amp; BUN
            </span>
            <button
              type="button"
              onClick={() => setNavDrawerOpen(false)}
              aria-label="Fechar menu de navegação"
              className="w-10 h-10 flex items-center justify-center rounded-full border border-[rgba(246,238,220,0.2)] text-[#F6EEDC] hover:border-[#E3B23C] hover:text-[#E3B23C] transition-colors cursor-pointer bg-transparent"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav aria-label="Diretório completo" className="mt-6 flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = path === item.to;
              return (
                <button
                  key={item.to}
                  type="button"
                  onClick={() => navigate(item.to)}
                  className={`group w-full text-left px-3 py-3 rounded-lg flex items-center justify-between transition-colors cursor-pointer border-0 ${
                    active
                      ? 'bg-[#211B13] text-[#E3B23C]'
                      : 'bg-transparent text-[#F6EEDC] hover:bg-[#18140E]'
                  }`}
                >
                  <div>
                    <div className="font-display text-xl tracking-wide flex items-center gap-2">
                      {item.to === '/3d-lab' && <Box className="w-4 h-4 text-[#E3B23C]" />}
                      {item.label}
                    </div>
                    <div className="font-sans-ui text-xs tracking-[0.12em] uppercase text-[#F6EEDC]/55 mt-0.5">
                      {item.sub}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-[#E3B23C]" />
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-6 border-t border-[rgba(246,238,220,0.12)] flex flex-col gap-3">
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => {
                setNavDrawerOpen(false);
                setSearchModalOpen(true);
              }}
              className="flex-1 py-2.5 px-4 rounded-full border border-[rgba(246,238,220,0.22)] text-[#F6EEDC] font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase hover:border-[#E3B23C] hover:text-[#E3B23C] transition-colors cursor-pointer bg-transparent"
            >
              Buscar Menu
            </button>
            <button
              type="button"
              onClick={() => {
                setNavDrawerOpen(false);
                setCartDrawerOpen(true);
              }}
              className="flex-1 py-2.5 px-4 rounded-full bg-[#E3B23C] text-[#17130F] font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#f0c252] transition-colors cursor-pointer border-0 flex items-center justify-center gap-2"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Sacola ({cartSummary.itemCount})
            </button>
          </div>
          <p className="font-sans-ui text-[11px] tracking-[0.1em] uppercase text-[#F6EEDC]/45 text-center m-0">
            Desenvolvido por IAgencia · Roberto Oliveira
          </p>
        </div>
      </aside>
    </div>
  );
}
