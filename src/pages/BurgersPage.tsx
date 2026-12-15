import React, { useMemo, useState } from 'react';
import { Box, ArrowRight } from 'lucide-react';
import { BURGERS, filterMenuItems } from '../utils/catalogLogic';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { Footer } from '../components/Footer';

const FILTERS = ['Todos', 'Duplo Bovino', 'Frango Crocante', 'Vegetal', 'Picante'];

export function BurgersPage() {
  const { navigate } = useStore();
  const [activeFilter, setActiveFilter] = useState('Todos');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  const items = useMemo(
    () => filterMenuItems(BURGERS, activeFilter, sortBy),
    [activeFilter, sortBy]
  );

  return (
    <div className="min-h-screen bg-[#110E09] text-[#F6EEDC] pt-24">
      <main className="max-w-[1320px] mx-auto px-6 md:px-12 pb-20">
        {/* Cabeçalho */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[rgba(246,238,220,0.12)]">
          <div>
            <p className="font-sans-ui text-xs font-semibold tracking-[0.16em] uppercase text-[#E3B23C] m-0">
              O Menu da Casa · Seis Clássicos de Vitrine
            </p>
            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl uppercase tracking-tight text-[#F6EEDC] mt-3 mb-0 headline-stroke">
              Smash Burgers Autorais
            </h1>
            <p className="font-display text-lg text-[#F6EEDC]/75 mt-3 mb-0 max-w-2xl">
              Acém e peito bovino maturados a seco, prensados na hora em chapa de ferro a 260°C e
              servidos no brioche de batata tostado com picles fermentados a frio.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/3d-lab')}
            className="self-start lg:self-auto px-5 py-3 rounded-full border border-[#E3B23C] text-[#E3B23C] hover:bg-[#E3B23C] hover:text-[#17130F] font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer bg-transparent inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Box className="w-4 h-4" />
            <span>Ver Builds em 3D</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Barra de Filtro e Ordenação */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-6">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filtrar burgers">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={activeFilter === f}
                onClick={() => setActiveFilter(f)}
                className={`px-4 py-2 rounded-full font-sans-ui text-xs font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer border whitespace-nowrap ${
                  activeFilter === f
                    ? 'bg-[#E3B23C] text-[#17130F] border-[#E3B23C]'
                    : 'bg-[#18140E] text-[#F6EEDC]/80 border-[rgba(246,238,220,0.14)] hover:border-[#E3B23C]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <label
              htmlFor="burger-sort"
              className="font-sans-ui text-xs tracking-[0.12em] uppercase text-[#F6EEDC]/60 whitespace-nowrap"
            >
              Ordenar
            </label>
            <select
              id="burger-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')}
              className="bg-[#18140E] border border-[rgba(246,238,220,0.18)] text-[#F6EEDC] rounded-lg px-3 py-2 font-sans-ui text-xs focus:outline-none focus:border-[#E3B23C]"
            >
              <option value="featured">Destaques da Casa</option>
              <option value="price-asc">Preço: Menor para Maior</option>
              <option value="price-desc">Preço: Maior para Menor</option>
            </select>
          </div>
        </div>

        {/* Grade de Produtos */}
        <div
          data-testid="burgers-grid"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 pt-2"
        >
          {items.map((item) => (
            <ProductCard key={item.id} item={item} />
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
