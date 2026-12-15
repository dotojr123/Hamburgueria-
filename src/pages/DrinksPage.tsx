import React from 'react';
import { DRINKS } from '../utils/catalogLogic';
import { ProductCard } from '../components/ProductCard';
import { Footer } from '../components/Footer';

export function DrinksPage() {
  return (
    <div className="min-h-screen bg-[#110E09] text-[#F6EEDC] pt-24">
      <main className="max-w-[1320px] mx-auto px-6 md:px-12 pb-20">
        <div className="pb-10 border-b border-[rgba(246,238,220,0.12)]">
          <p className="font-sans-ui text-xs font-semibold tracking-[0.16em] uppercase text-[#E3B23C] m-0">
            Gelados &amp; Batidos na Hora
          </p>
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl uppercase tracking-tight text-[#F6EEDC] mt-3 mb-0 headline-stroke">
            Bebidas &amp; Shakes Artesanais
          </h1>
          <p className="font-display text-lg text-[#F6EEDC]/75 mt-3 mb-0 max-w-2xl">
            Milk-shakes de creme custard batidos no momento, acompanhados por refrigerantes
            artesanais de noz-de-cola defumada e limonadas frescas de yuzu.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 pt-10">
          {DRINKS.map((item) => (
            <ProductCard key={item.id} item={item} />
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
