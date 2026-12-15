import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ShoppingBag } from 'lucide-react';
import {
  ThreeBurgerScene,
  type CameraPresetId,
  type PlinthMode,
} from '../components/ThreeBurgerScene';
import { BURGERS, formatBRL } from '../utils/catalogLogic';
import { useStore } from '../context/StoreContext';
import type { BurgerVariantId } from '../types';

const VARIANTS: { id: BurgerVariantId; label: string }[] = [
  { id: 'classic', label: 'Clássico' },
  { id: 'bacon', label: 'Bacon' },
  { id: 'truffle', label: 'Trufado' },
  { id: 'chicken', label: 'Frango' },
  { id: 'fire', label: 'Fogo' },
  { id: 'garden', label: 'Jardim' },
];

const CAMERA_OPTIONS: { id: CameraPresetId; label: string }[] = [
  { id: 'hero', label: 'Herói 3/4' },
  { id: 'profile', label: 'Perfil Camadas' },
  { id: 'top', label: 'Topo Brioche' },
  { id: 'plinth', label: 'Base Baixa' },
];

export function ThreeDLabPage() {
  const { addToCart } = useStore();
  const [variant, setVariant] = useState<BurgerVariantId>('truffle');
  const [explodeAmount, setExplodeAmount] = useState<number>(0.42);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('hero');
  const [plinthMode, setPlinthMode] = useState<PlinthMode>('basalt');
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);

  const selectedBurger = BURGERS.find((b) => b.variant3d === variant) ?? BURGERS[0];

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#110E09]">
      {/* Viewport WebGL dedicado (centro 100% desobstruído) */}
      <div className="absolute inset-0">
        <ThreeBurgerScene
          variant={variant}
          explodeAmount={explodeAmount}
          cameraPreset={cameraPreset}
          plinthMode={plinthMode}
        />
      </div>

      {/* Título técnico minimalista no topo esquerdo */}
      <div className="fixed top-[76px] left-6 z-10 pointer-events-none max-w-xs">
        <p className="font-sans-ui text-[11px] font-semibold tracking-[0.16em] uppercase text-[#E3B23C] m-0">
          Atelier Burger 3D
        </p>
        <h1 className="font-display text-2xl sm:text-3xl text-[#F6EEDC] mt-1 mb-0">
          {selectedBurger.name}
        </h1>
        <p className="font-sans-ui text-xs text-[#F6EEDC]/65 mt-1 mb-0 tabular-nums">
          {formatBRL(selectedBurger.price)} · {selectedBurger.calories} kcal · Arraste para girar
        </p>
      </div>

      {/* Dock inferior retrátil */}
      <div
        className="fixed z-20 flex flex-col items-center transition-transform duration-300"
        style={{
          left: '50%',
          bottom: '18px',
          width: 'min(920px, 94vw)',
          transform: dockCollapsed
            ? 'translate(-50%, calc(100% - 34px))'
            : 'translate(-50%, 0)',
        }}
      >
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="px-4 py-1.5 rounded-t-xl bg-[#18140E] border border-b-0 border-[rgba(246,238,220,0.16)] text-[#E3B23C] font-sans-ui text-[11px] font-semibold tracking-[0.14em] uppercase flex items-center gap-1.5 cursor-pointer"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              <span>Mostrar Controles</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              <span>Ocultar Controles</span>
            </>
          )}
        </button>

        <div className="w-full rounded-2xl bg-[#18140E]/95 border border-[rgba(246,238,220,0.16)] px-5 py-4 shadow-2xl flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Controle deslizante de explosão das camadas */}
            <div className="flex items-center gap-3 flex-1 min-w-[200px]">
              <label
                htmlFor="explode-slider"
                className="font-sans-ui text-[11px] font-semibold tracking-[0.14em] uppercase text-[#F6EEDC]/80 whitespace-nowrap"
              >
                Explodir Camadas
              </label>
              <input
                id="explode-slider"
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={explodeAmount}
                onChange={(e) => setExplodeAmount(Number(e.target.value))}
                className="w-full accent-[#E3B23C] cursor-pointer"
              />
              <span className="font-sans-ui text-xs text-[#E3B23C] tabular-nums w-9 text-right">
                {Math.round(explodeAmount * 100)}%
              </span>
            </div>

            {/* Presets de câmera */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {CAMERA_OPTIONS.map((cam) => (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => setCameraPreset(cam.id)}
                  className={`px-3 py-1.5 rounded-lg font-sans-ui text-[11px] font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer border whitespace-nowrap ${
                    cameraPreset === cam.id
                      ? 'bg-[#E3B23C] text-[#17130F] border-[#E3B23C]'
                      : 'bg-[#110E09] text-[#F6EEDC]/75 border-[rgba(246,238,220,0.14)] hover:border-[#E3B23C]'
                  }`}
                >
                  {cam.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[rgba(246,238,220,0.1)]">
            {/* Variantes do burger */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {VARIANTS.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVariant(v.id)}
                  className={`px-3 py-1.5 rounded-full font-sans-ui text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer border whitespace-nowrap ${
                    variant === v.id
                      ? 'bg-[#F6EEDC] text-[#110E09] border-[#F6EEDC]'
                      : 'bg-transparent text-[#F6EEDC]/75 border-[rgba(246,238,220,0.18)] hover:border-[#E3B23C]'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 ml-auto">
              {/* Modo de base */}
              <button
                type="button"
                onClick={() =>
                  setPlinthMode((m) => (m === 'basalt' ? 'skillet' : 'basalt'))
                }
                className="px-3 py-1.5 rounded-full border border-[rgba(246,238,220,0.2)] text-[#F6EEDC]/80 hover:border-[#E3B23C] hover:text-[#E3B23C] font-sans-ui text-[11px] font-semibold tracking-[0.12em] uppercase bg-transparent cursor-pointer whitespace-nowrap"
              >
                Base: {plinthMode === 'basalt' ? 'Basalto' : 'Chapa'}
              </button>

              <button
                type="button"
                onClick={() => addToCart(selectedBurger, { openDrawer: true })}
                className="px-4 py-1.5 rounded-full bg-[#E3B23C] text-[#17130F] hover:bg-[#f0c252] font-sans-ui text-[11px] font-semibold tracking-[0.12em] uppercase border-0 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                Pedir {selectedBurger.shortTag}
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
