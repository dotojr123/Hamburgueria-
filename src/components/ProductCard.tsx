import React from 'react';
import { Plus, ArrowRight } from 'lucide-react';
import type { MenuItem } from '../types';
import { useStore } from '../context/StoreContext';
import { formatBRL } from '../utils/catalogLogic';

export function ProductCard({ item }: { item: MenuItem }) {
  const { navigate, addToCart } = useStore();

  const handleOpenDetail = () => {
    if (item.category === 'burgers') {
      navigate(`/burgers/${item.slug}`);
    } else {
      addToCart(item, { openDrawer: true });
    }
  };

  return (
    <article className="group flex flex-col bg-[#18140E] border border-[rgba(246,238,220,0.1)] rounded-xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:border-[rgba(227,178,60,0.4)]">
      <button
        type="button"
        onClick={handleOpenDetail}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#110E09] p-0 border-0 cursor-pointer block"
        aria-label={`Ver ${item.name}`}
      >
        <img
          src={item.image}
          alt={item.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </button>

      <div className="p-6 flex flex-col flex-1 justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 font-sans-ui text-[11px] font-semibold tracking-[0.14em] uppercase text-[#E3B23C]">
            <span>{item.dietTag}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums text-[#F6EEDC]/60">{item.calories} kcal</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums text-[#F6EEDC]/60">{item.prepMinutes} min</span>
          </div>

          <div className="flex items-baseline justify-between gap-3 mt-2">
            <h2 className="font-display text-2xl text-[#F6EEDC] m-0 leading-tight">
              {item.name}
            </h2>
            <span className="font-sans-ui text-base font-semibold text-[#F6EEDC] tabular-nums shrink-0">
              {formatBRL(item.price)}
            </span>
          </div>

          <p className="font-display text-[15px] text-[#F6EEDC]/75 mt-2 mb-0 leading-relaxed">
            {item.tagline}
          </p>
        </div>

        <div className="flex items-center gap-3 pt-3 border-t border-[rgba(246,238,220,0.08)]">
          <button
            type="button"
            onClick={() => addToCart(item, { openDrawer: true })}
            className="flex-1 py-2.5 px-4 rounded-full bg-[#E3B23C] text-[#17130F] hover:bg-[#f0c252] font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer border-0 inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Adicionar</span>
          </button>

          {item.category === 'burgers' && (
            <button
              type="button"
              onClick={() => navigate(`/burgers/${item.slug}`)}
              aria-label={`Personalizar ${item.name}`}
              className="py-2.5 px-4 rounded-full border border-[rgba(246,238,220,0.22)] text-[#F6EEDC] hover:border-[#E3B23C] hover:text-[#E3B23C] font-sans-ui text-xs font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer bg-transparent inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>Montar</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
