import React from 'react';
import { useStore } from '../context/StoreContext';

export function Footer() {
  const { navigate } = useStore();

  const linkCls =
    'font-sans-ui text-xs tracking-[0.12em] uppercase text-[#F6EEDC]/70 hover:text-[#E3B23C] transition-colors bg-transparent border-0 p-0 cursor-pointer text-left';

  return (
    <footer className="bg-[#110E09] border-t border-[rgba(246,238,220,0.12)] pt-16 pb-12 px-6 md:px-12">
      <div className="max-w-[1320px] mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-[rgba(246,238,220,0.1)]">
        <div className="md:col-span-1">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="font-display text-3xl text-[#F6EEDC] tracking-wide bg-transparent border-0 p-0 cursor-pointer"
          >
            EMBER &amp; BUN
          </button>
          <p className="font-display text-sm text-[#F6EEDC]/70 mt-3 leading-relaxed max-w-xs">
            Prensado na hora em chapa de ferro a 260°C. Carne fresca maturada, picles fermentados
            na casa e brioche de batata tostado.
          </p>
        </div>

        <div>
          <h3 className="font-sans-ui text-xs font-semibold tracking-[0.16em] uppercase text-[#E3B23C] mb-4">
            Cardápio
          </h3>
          <ul className="list-none p-0 m-0 flex flex-col gap-2.5">
            <li>
              <button type="button" onClick={() => navigate('/burgers')} className={linkCls}>
                Burgers Especiais
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/sides')} className={linkCls}>
                Porções &amp; Fritas
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/drinks')} className={linkCls}>
                Bebidas &amp; Shakes
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/order')} className={linkCls}>
                Pedido &amp; Checkout
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans-ui text-xs font-semibold tracking-[0.16em] uppercase text-[#E3B23C] mb-4">
            Experiência
          </h3>
          <ul className="list-none p-0 m-0 flex flex-col gap-2.5">
            <li>
              <button type="button" onClick={() => navigate('/')} className={linkCls}>
                História em Scroll
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/3d-lab')} className={linkCls}>
                Atelier Burger 3D
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/craft')} className={linkCls}>
                Nossa Arte &amp; Origem
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/locations')} className={linkCls}>
                Unidades &amp; Eventos
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans-ui text-xs font-semibold tracking-[0.16em] uppercase text-[#E3B23C] mb-4">
            Portfólio &amp; Agência
          </h3>
          <ul className="list-none p-0 m-0 flex flex-col gap-2.5">
            <li>
              <button type="button" onClick={() => navigate('/portfolio')} className={linkCls}>
                Estudo de Caso &amp; Docs
              </button>
            </li>
            <li className="font-sans-ui text-xs text-[#F6EEDC]/60">
              IAgencia &amp; Roberto Oliveira
            </li>
            <li className="font-sans-ui text-xs text-[#F6EEDC]/60">
              Cupom: <span className="text-[#E3B23C]">EMBER10</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-[1320px] mx-auto pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-sans-ui text-[#F6EEDC]/50">
        <span>© {new Date().getFullYear()} Ember &amp; Bun Smash Kitchen · Marca Fictícia de Portfólio</span>
        <span>
          Desenvolvido para Vercel por{' '}
          <button
            type="button"
            onClick={() => navigate('/portfolio')}
            className="text-[#E3B23C] hover:underline bg-transparent border-0 p-0 cursor-pointer font-sans-ui text-xs"
          >
            IAgencia &amp; Roberto Oliveira
          </button>
        </span>
      </div>
    </footer>
  );
}
