import React from 'react';
import { ArrowRight, Box, Layers, Cpu, Globe } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Footer } from '../components/Footer';

export function PortfolioPage() {
  const { navigate } = useStore();

  return (
    <div className="min-h-screen bg-[#110E09] text-[#F6EEDC] pt-24">
      <main className="max-w-[1100px] mx-auto px-6 md:px-12 pb-20">
        <div className="pb-10 border-b border-[rgba(246,238,220,0.12)]">
          <p className="font-sans-ui text-xs font-semibold tracking-[0.16em] uppercase text-[#E3B23C] m-0">
            Estudo de Caso de Portfólio · Pronto para Vercel
          </p>
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl uppercase tracking-tight text-[#F6EEDC] mt-3 mb-0 headline-stroke">
            Ember &amp; Bun
          </h1>
          <p className="font-display text-xl text-[#F6EEDC]/80 mt-4 mb-0 leading-relaxed max-w-3xl">
            Projetado e desenvolvido pela <strong className="text-[#E3B23C] font-normal">IAgencia</strong> &amp;{' '}
            <strong className="text-[#E3B23C] font-normal">Roberto Oliveira</strong> como uma
            experiência digital gastronômica de referência, unindo cinema quadro a quadro via
            WebCodecs, inspeção 3D PBR em Three.js e fluxo completo de e-commerce.
          </p>
        </div>

        {/* Créditos e Ficha Técnica */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-10">
          {[
            { label: 'Agência', value: 'IAgencia' },
            { label: 'Direção & Engenharia', value: 'Roberto Oliveira' },
            { label: 'Hospedagem Alvo', value: 'Vercel Edge SPA' },
            { label: 'Marca Fictícia', value: 'Ember & Bun Kitchen' },
          ].map((item) => (
            <div
              key={item.label}
              className="p-5 rounded-xl bg-[#18140E] border border-[rgba(246,238,220,0.1)]"
            >
              <div className="font-sans-ui text-[11px] font-semibold tracking-[0.14em] uppercase text-[#E3B23C]">
                {item.label}
              </div>
              <div className="font-display text-xl text-[#F6EEDC] mt-1.5">{item.value}</div>
            </div>
          ))}
        </section>

        {/* Detalhamento de Arquitetura */}
        <section className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-7">
          <div className="p-7 rounded-2xl bg-[#18140E] border border-[rgba(246,238,220,0.1)]">
            <div className="flex items-center gap-2.5 text-[#E3B23C] font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase">
              <Layers className="w-4 h-4" />
              <span>Motor de Scroll Story</span>
            </div>
            <h2 className="font-display text-2xl text-[#F6EEDC] mt-3 mb-0">
              Pipeline WebCodecs + mp4box.js
            </h2>
            <p className="font-display text-base text-[#F6EEDC]/75 mt-3 leading-relaxed">
              Como clipes MP4 de keyframe único não avançam nem retornam suavemente com seek
              nativo de vídeo, um Web Worker dedicado demuxa amostras H.264 com mp4box.js,
              decodifica via WebCodecs VideoDecoder em cache LRU de 60 ImageBitmaps e compõe
              interpolação sub-quadro, extensão superior e encaixe elíptico no pedestal TRUFADO.
            </p>
          </div>

          <div className="p-7 rounded-2xl bg-[#18140E] border border-[rgba(246,238,220,0.1)]">
            <div className="flex items-center gap-2.5 text-[#E3B23C] font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase">
              <Box className="w-4 h-4" />
              <span>Atelier Espacial 3D</span>
            </div>
            <h2 className="font-display text-2xl text-[#F6EEDC] mt-3 mb-0">
              Hamburgueria Procedural em Three.js
            </h2>
            <p className="font-display text-base text-[#F6EEDC]/75 mt-3 leading-relaxed">
              Um modelo procedural composto em THREE.Group com 8 camadas, pães em LatheGeometry,
              sementes de gergelim via InstancedMesh, mapas procedurais CanvasTexture para carne e
              basalto, reflexos RoomEnvironment e controle de quadros afterDraw() para WebGL.
            </p>
          </div>

          <div className="p-7 rounded-2xl bg-[#18140E] border border-[rgba(246,238,220,0.1)]">
            <div className="flex items-center gap-2.5 text-[#E3B23C] font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase">
              <Cpu className="w-4 h-4" />
              <span>Sistema de Design</span>
            </div>
            <h2 className="font-display text-2xl text-[#F6EEDC] mt-3 mb-0">
              Tokens Editoriais Castoro &amp; Jost
            </h2>
            <p className="font-display text-base text-[#F6EEDC]/75 mt-3 leading-relaxed">
              Construído com a paleta exata da Ember &amp; Bun: #110E09 Palco Espresso, #F6EEDC
              Creme Quente e #E3B23C Ouro Mostarda, escalonados proporcionalmente pela unidade --u
              em 1440×810 no desktop e grade vertical adaptativa abaixo de 820px.
            </p>
          </div>

          <div className="p-7 rounded-2xl bg-[#18140E] border border-[rgba(246,238,220,0.1)]">
            <div className="flex items-center gap-2.5 text-[#E3B23C] font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase">
              <Globe className="w-4 h-4" />
              <span>Publicação na Vercel</span>
            </div>
            <h2 className="font-display text-2xl text-[#F6EEDC] mt-3 mb-0">
              Rotas SPA &amp; Documentação Completa
            </h2>
            <p className="font-display text-base text-[#F6EEDC]/75 mt-3 leading-relaxed">
              Inclui vercel.json com reescrita SPA para todas as páginas de catálogo, Atelier 3D e
              checkout, além de documentação técnica bilíngue/pt-BR completa em README.md e DOCS.md
              na raiz do repositório.
            </p>
          </div>
        </section>

        <div className="mt-12 flex flex-wrap gap-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-6 py-3 rounded-full bg-[#E3B23C] text-[#17130F] font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase border-0 cursor-pointer inline-flex items-center gap-2"
          >
            <span>Explorar Scroll Story</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/3d-lab')}
            className="px-6 py-3 rounded-full border border-[#E3B23C] text-[#E3B23C] font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase bg-transparent cursor-pointer inline-flex items-center gap-2"
          >
            <Box className="w-4 h-4" />
            <span>Abrir Atelier Burger 3D</span>
          </button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
