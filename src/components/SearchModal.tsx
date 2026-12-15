import React, { useEffect, useMemo, useState } from 'react';
import { X, Search, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ALL_MENU_ITEMS, formatBRL } from '../utils/catalogLogic';

const CATEGORY_PT: Record<string, string> = {
  burgers: 'BURGERS',
  sides: 'PORÇÕES',
  drinks: 'BEBIDAS',
};

export function SearchModal() {
  const { searchModalOpen, setSearchModalOpen, navigate, addToCart } = useStore();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && searchModalOpen) setSearchModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchModalOpen, setSearchModalOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_MENU_ITEMS.slice(0, 6);
    return ALL_MENU_ITEMS.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q) ||
        item.ingredients.some((ing) => ing.toLowerCase().includes(q)) ||
        item.category.toLowerCase().includes(q)
    );
  }, [query]);

  if (!searchModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Buscar no cardápio Ember & Bun"
    >
      <div
        className="fixed inset-0 bg-black/80"
        onClick={() => setSearchModalOpen(false)}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-2xl bg-[#110E09] border border-[rgba(246,238,220,0.18)] rounded-xl overflow-hidden shadow-2xl">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[rgba(246,238,220,0.12)]">
          <Search className="w-5 h-5 text-[#E3B23C] shrink-0" />
          <label htmlFor="menu-search-input" className="sr-only">
            Buscar burgers, porções, bebidas ou ingredientes
          </label>
          <input
            id="menu-search-input"
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar smash burgers, trufa, bacon, milkshakes..."
            className="flex-1 bg-transparent border-0 text-[#F6EEDC] placeholder-[#F6EEDC]/40 font-display text-lg focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchModalOpen(false)}
            aria-label="Fechar busca"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#F6EEDC]/70 hover:text-[#E3B23C] bg-transparent border-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4">
          {results.length === 0 ? (
            <p className="font-sans-ui text-sm text-[#F6EEDC]/60 text-center py-8">
              Nenhum item encontrado para &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <ul className="list-none p-0 m-0 flex flex-col gap-2">
              {results.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-4 p-3 rounded-lg hover:bg-[#18140E] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSearchModalOpen(false);
                      if (item.category === 'burgers') {
                        navigate(`/burgers/${item.slug}`);
                      } else {
                        navigate(`/${item.category}`);
                      }
                    }}
                    className="flex items-center gap-4 text-left bg-transparent border-0 p-0 cursor-pointer flex-1 min-w-0"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 object-cover rounded-md shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-display text-lg text-[#F6EEDC] truncate">
                        {item.name}
                      </div>
                      <div className="font-sans-ui text-xs text-[#F6EEDC]/60 truncate">
                        {CATEGORY_PT[item.category] ?? item.category.toUpperCase()} · {item.tagline}
                      </div>
                    </div>
                  </button>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-sans-ui text-sm font-semibold text-[#E3B23C] tabular-nums">
                      {formatBRL(item.price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        addToCart(item, { openDrawer: true });
                        setSearchModalOpen(false);
                      }}
                      className="px-3 py-1.5 rounded-full border border-[#E3B23C] text-[#E3B23C] hover:bg-[#E3B23C] hover:text-[#17130F] font-sans-ui text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer bg-transparent"
                    >
                      Adicionar
                    </button>
                    <ArrowRight className="w-4 h-4 text-[#F6EEDC]/40 hidden sm:block" />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
