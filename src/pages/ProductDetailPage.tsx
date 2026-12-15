import React, { useMemo, useState } from 'react';
import { ArrowLeft, Box, Check, Minus, Plus, ShoppingBag } from 'lucide-react';
import {
  BURGERS,
  MENU_ADDONS,
  calculateItemUnitPrice,
  formatBRL,
} from '../utils/catalogLogic';
import { useStore } from '../context/StoreContext';
import { ThreeBurgerScene } from '../components/ThreeBurgerScene';
import { Footer } from '../components/Footer';
import type { MenuAddon } from '../types';

const PATTY_TIERS: { value: 'Single' | 'Double' | 'Triple'; label: string }[] = [
  { value: 'Single', label: 'Simples' },
  { value: 'Double', label: 'Duplo' },
  { value: 'Triple', label: 'Triplo' },
];

export function ProductDetailPage({ slug }: { slug: string }) {
  const { navigate, addToCart } = useStore();

  const item = useMemo(
    () => BURGERS.find((b) => b.slug === slug) ?? BURGERS[0],
    [slug]
  );

  const [viewMode, setViewMode] = useState<'photo' | '3d'>('photo');
  const [explode3d, setExplode3d] = useState<number>(0.35);
  const [pattyCount, setPattyCount] = useState<'Single' | 'Double' | 'Triple'>('Double');
  const [selectedAddons, setSelectedAddons] = useState<MenuAddon[]>([]);
  const [quantity, setQuantity] = useState<number>(1);
  const [notes, setNotes] = useState<string>('');

  const unitPrice = useMemo(
    () =>
      calculateItemUnitPrice(item.price, {
        pattyCount: item.supportsPattyCount ? pattyCount : undefined,
        addons: selectedAddons,
      }),
    [item, pattyCount, selectedAddons]
  );

  const toggleAddon = (addon: MenuAddon) => {
    setSelectedAddons((prev) =>
      prev.some((a) => a.id === addon.id)
        ? prev.filter((a) => a.id !== addon.id)
        : [...prev, addon]
    );
  };

  return (
    <div className="min-h-screen bg-[#110E09] text-[#F6EEDC] pt-24">
      <main className="max-w-[1320px] mx-auto px-6 md:px-12 pb-20">
        <button
          type="button"
          onClick={() => navigate('/burgers')}
          className="inline-flex items-center gap-2 font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase text-[#F6EEDC]/70 hover:text-[#E3B23C] transition-colors bg-transparent border-0 p-0 cursor-pointer mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para Burgers</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Coluna Esquerda: Foto de Estúdio / Viewport 3D Interativo */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#18140E] border border-[rgba(246,238,220,0.12)]">
              {viewMode === 'photo' ? (
                <img
                  src={item.image}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full relative">
                  <ThreeBurgerScene
                    variant={item.variant3d ?? 'classic'}
                    explodeAmount={explode3d}
                    cameraPreset="hero"
                    plinthMode="basalt"
                    compact
                  />
                  <div className="absolute bottom-4 left-4 right-4 bg-[#18140E]/95 border border-[rgba(246,238,220,0.14)] rounded-xl px-4 py-2.5 flex items-center gap-3">
                    <label
                      htmlFor="pdp-explode"
                      className="font-sans-ui text-[11px] font-semibold tracking-[0.12em] uppercase text-[#E3B23C] whitespace-nowrap"
                    >
                      Explodir Camadas
                    </label>
                    <input
                      id="pdp-explode"
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={explode3d}
                      onChange={(e) => setExplode3d(Number(e.target.value))}
                      className="flex-1 accent-[#E3B23C] cursor-pointer"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="inline-flex rounded-full bg-[#18140E] p-1 border border-[rgba(246,238,220,0.12)]">
                <button
                  type="button"
                  onClick={() => setViewMode('photo')}
                  className={`px-4 py-1.5 rounded-full font-sans-ui text-xs font-semibold tracking-[0.12em] uppercase cursor-pointer border-0 transition-colors ${
                    viewMode === 'photo'
                      ? 'bg-[#E3B23C] text-[#17130F]'
                      : 'bg-transparent text-[#F6EEDC]/70'
                  }`}
                >
                  Foto de Estúdio
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('3d')}
                  className={`px-4 py-1.5 rounded-full font-sans-ui text-xs font-semibold tracking-[0.12em] uppercase cursor-pointer border-0 inline-flex items-center gap-1.5 transition-colors ${
                    viewMode === '3d'
                      ? 'bg-[#E3B23C] text-[#17130F]'
                      : 'bg-transparent text-[#F6EEDC]/70'
                  }`}
                >
                  <Box className="w-3.5 h-3.5" />
                  <span>Inspecionar em 3D</span>
                </button>
              </div>

              <span className="font-sans-ui text-xs text-[#F6EEDC]/55 tabular-nums">
                {item.calories} kcal · Preparo {item.prepMinutes} min
              </span>
            </div>

            {/* Arquitetura de Camadas */}
            <div className="mt-4 p-6 rounded-2xl bg-[#18140E] border border-[rgba(246,238,220,0.1)]">
              <h2 className="font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase text-[#E3B23C] m-0">
                Arquitetura de Camadas
              </h2>
              <ul className="list-none p-0 m-0 mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {item.ingredients.map((ing, idx) => (
                  <li
                    key={ing}
                    className="font-display text-base text-[#F6EEDC]/85 flex items-center gap-2.5"
                  >
                    <span className="font-sans-ui text-xs text-[#E3B23C] tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span>{ing}</span>
                  </li>
                ))}
              </ul>
              <p className="font-sans-ui text-xs text-[#F6EEDC]/55 mt-4 mb-0">
                Alérgenos: {item.allergens.join(' · ') || 'Nenhum'}
              </p>
            </div>
          </div>

          {/* Coluna Direita: Configurador de Compra */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 bg-[#18140E] border border-[rgba(246,238,220,0.12)] rounded-2xl p-7">
            <div className="font-sans-ui text-xs font-semibold tracking-[0.16em] uppercase text-[#E3B23C]">
              {item.dietTag} · {item.shortTag}
            </div>
            <h1 className="font-display text-4xl text-[#F6EEDC] mt-2 mb-0 headline-stroke">
              {item.name}
            </h1>
            <div className="font-display text-2xl text-[#E3B23C] mt-2 tabular-nums">
              {formatBRL(unitPrice)}
            </div>
            <p className="font-display text-base text-[#F6EEDC]/80 mt-4 leading-relaxed">
              {item.description}
            </p>

            {/* Seletor de Discos */}
            {item.supportsPattyCount && (
              <div className="mt-6 pt-6 border-t border-[rgba(246,238,220,0.1)]">
                <div className="font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase text-[#F6EEDC]/80 mb-3">
                  Quantidade de Discos
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {PATTY_TIERS.map((tier) => (
                    <button
                      key={tier.value}
                      type="button"
                      onClick={() => setPattyCount(tier.value)}
                      className={`py-2.5 px-3 rounded-lg font-sans-ui text-xs font-semibold tracking-[0.1em] uppercase border transition-colors cursor-pointer ${
                        pattyCount === tier.value
                          ? 'bg-[#E3B23C] text-[#17130F] border-[#E3B23C]'
                          : 'bg-[#110E09] text-[#F6EEDC]/80 border-[rgba(246,238,220,0.16)] hover:border-[#E3B23C]'
                      }`}
                    >
                      {tier.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Adicionais */}
            <div className="mt-6 pt-6 border-t border-[rgba(246,238,220,0.1)]">
              <div className="font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase text-[#F6EEDC]/80 mb-3">
                Extras da Cozinha
              </div>
              <div className="flex flex-col gap-2">
                {MENU_ADDONS.map((addon) => {
                  const checked = selectedAddons.some((a) => a.id === addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddon(addon)}
                      className={`w-full px-3.5 py-2.5 rounded-lg border flex items-center justify-between text-left transition-colors cursor-pointer ${
                        checked
                          ? 'bg-[#211B13] border-[#E3B23C] text-[#F6EEDC]'
                          : 'bg-[#110E09] border-[rgba(246,238,220,0.12)] text-[#F6EEDC]/80 hover:border-[rgba(246,238,220,0.3)]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 font-sans-ui text-xs">
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center border ${
                            checked
                              ? 'bg-[#E3B23C] border-[#E3B23C] text-[#17130F]'
                              : 'border-[rgba(246,238,220,0.3)]'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3" />}
                        </span>
                        <span>{addon.name}</span>
                      </span>
                      <span className="font-sans-ui text-xs text-[#E3B23C] tabular-nums">
                        +{formatBRL(addon.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Observações da Cozinha */}
            <div className="mt-6">
              <label
                htmlFor="kitchen-notes"
                className="block font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase text-[#F6EEDC]/80 mb-2"
              >
                Observações (Opcional)
              </label>
              <input
                id="kitchen-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex.: pão sem gergelim, picles extra, molho à parte"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#110E09] border border-[rgba(246,238,220,0.16)] text-[#F6EEDC] placeholder-[#F6EEDC]/35 font-sans-ui text-xs focus:outline-none focus:border-[#E3B23C]"
              />
            </div>

            {/* Quantidade + Botão Principal */}
            <div className="mt-6 pt-6 border-t border-[rgba(246,238,220,0.1)] flex items-center gap-3">
              <div className="inline-flex items-center border border-[rgba(246,238,220,0.2)] rounded-full bg-[#110E09]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Diminuir quantidade"
                  className="w-10 h-11 flex items-center justify-center text-[#F6EEDC] hover:text-[#E3B23C] bg-transparent border-0 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-2 font-sans-ui text-sm font-semibold tabular-nums text-[#F6EEDC]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Aumentar quantidade"
                  className="w-10 h-11 flex items-center justify-center text-[#F6EEDC] hover:text-[#E3B23C] bg-transparent border-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  addToCart(item, {
                    pattyCount: item.supportsPattyCount ? pattyCount : undefined,
                    addons: selectedAddons,
                    quantity,
                    notes: notes.trim() || undefined,
                    openDrawer: true,
                  })
                }
                className="flex-1 h-11 px-6 rounded-full bg-[#E3B23C] text-[#17130F] hover:bg-[#f0c252] font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase border-0 cursor-pointer inline-flex items-center justify-center gap-2 transition-colors tabular-nums"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Adicionar ao Pedido · {formatBRL(unitPrice * quantity)}</span>
              </button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
