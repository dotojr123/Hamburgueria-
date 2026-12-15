import React from 'react';
import { ArrowRight, Box } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ASSETS } from '../utils/catalogLogic';
import { Footer } from '../components/Footer';

const PILLARS = [
  {
    num: '01',
    title: 'Chapa de Ferro a 260°C',
    body: 'Cada esfera de acém e peito é prensada no aço temperado por 90 segundos para ativar caramelização Maillard profunda e bordas finas e crocantes.',
  },
  {
    num: '02',
    title: 'Brioche de Batata na Manteiga',
    body: 'Assado diariamente com manteiga fermentada e fécula de batata para um miolo aerado que cede suavemente e sustenta molhos quentes sem rasgar.',
  },
  {
    num: '03',
    title: 'Picles em Barril & Molhos da Casa',
    body: 'Pepinos salmourados a frio, geleia de chalotas tostadas e molho Ember artesanal equilibrado com sementes de mostarda, fumaça e acidez precisa.',
  },
];

export function CraftPage() {
  const { navigate } = useStore();

  return (
    <div className="min-h-screen bg-[#110E09] text-[#F6EEDC] pt-24">
      <main className="max-w-[1320px] mx-auto px-6 md:px-12 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch pb-16 border-b border-[rgba(246,238,220,0.12)]">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="font-sans-ui text-xs font-semibold tracking-[0.16em] uppercase text-[#E3B23C] m-0">
              Filosofia da Cozinha
            </p>
            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl uppercase tracking-tight text-[#F6EEDC] mt-3 mb-0 headline-stroke">
              Camadas pensadas, prensado na hora.
            </h1>
            <p className="font-display text-lg text-[#F6EEDC]/80 mt-5 leading-relaxed">
              A Ember &amp; Bun nasceu de uma obsessão simples: o contraste entre uma crosta de
              carne fina e vitrificada e um brioche macio e quentinho. Nada vai ao congelador, nada
              espera sob estufa.
            </p>
            <div className="flex flex-wrap gap-4 mt-7">
              <button
                type="button"
                onClick={() => navigate('/burgers')}
                className="px-6 py-3 rounded-full bg-[#E3B23C] text-[#17130F] hover:bg-[#f0c252] font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase border-0 cursor-pointer inline-flex items-center gap-2"
              >
                <span>Explorar Cardápio</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/3d-lab')}
                className="px-6 py-3 rounded-full border border-[#E3B23C] text-[#E3B23C] hover:bg-[#E3B23C] hover:text-[#17130F] font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase bg-transparent cursor-pointer inline-flex items-center gap-2 transition-colors"
              >
                <Box className="w-4 h-4" />
                <span>Atelier Burger 3D</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[320px] rounded-2xl overflow-hidden bg-[#18140E] border border-[rgba(246,238,220,0.12)]">
              <img
                src={ASSETS.lineupPlate}
                alt="Seis burgers autorais da Ember & Bun alinhados em pedestais de pedra"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <section className="pt-14 grid grid-cols-1 md:grid-cols-3 gap-8">
          {PILLARS.map((p) => (
            <div
              key={p.num}
              className="p-7 rounded-2xl bg-[#18140E] border border-[rgba(246,238,220,0.1)]"
            >
              <div className="font-sans-ui text-xs font-semibold tracking-[0.16em] uppercase text-[#E3B23C]">
                {p.num}. Técnica
              </div>
              <h2 className="font-display text-2xl text-[#F6EEDC] mt-3 mb-0">{p.title}</h2>
              <p className="font-display text-base text-[#F6EEDC]/75 mt-3 mb-0 leading-relaxed">
                {p.body}
              </p>
            </div>
          ))}
        </section>
      </main>
      <Footer />
    </div>
  );
}
