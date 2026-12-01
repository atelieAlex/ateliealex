import {ArrowRight} from 'lucide-react';
import {HERO_IMAGE} from '../data/products';

export function Hero() {
  return (
    <section
      id="inicio"
      className="relative overflow-hidden border-b border-[#d4af37]/20 pt-10 pb-16 sm:pt-14 sm:pb-24"
    >
      <div className="mx-auto grid max-w-6xl items-stretch gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Left Editorial Column */}
        <div className="flex flex-col justify-center lg:col-span-5">
          <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#d4af37]">
            Galeria Autoral · Peças Únicas
          </p>

          <h1
            className="font-serif-display mt-4 text-4xl font-semibold leading-[1.08] tracking-tight text-[#f3e9d2] sm:text-5xl lg:text-[3.4rem]"
            style={{textWrap: 'balance'}}
          >
            Obras que atravessam o tempo em{' '}
            <span className="text-gold-gradient italic font-bold">óleo e ouro</span>
          </h1>

          <p className="mt-5 max-w-prose text-base leading-relaxed text-[#cbbca0]">
            Cada tela e cada caixa em decoupage nasce de um processo lento, manual e irrepetível —
            concebido para transformar espaços íntimos em galerias de memória e beleza duradoura.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#galeria"
              className="btn-gold inline-flex h-12 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-sm px-7 text-sm font-semibold tracking-wide focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5e6a8]"
            >
              <span>Ver Galeria</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href="#sobre"
              className="inline-flex h-12 shrink-0 items-center whitespace-nowrap rounded-sm border border-[#d4af37]/40 bg-[#3e2615]/55 px-6 text-sm font-medium text-[#f3e9d2] transition-colors duration-150 hover:border-[#d4af37] hover:bg-[#3e2615] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4af37]"
            >
              Conhecer o Ateliê
            </a>
          </div>

          {/* Quiet metadata strip without pills */}
          <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#d4af37]/20 pt-5 text-xs tracking-wide text-[#cbbca0]">
            <span>Pinturas a Óleo</span>
            <span aria-hidden="true" className="text-[#d4af37]">
              ·
            </span>
            <span>Vidro Pintado à Mão</span>
            <span aria-hidden="true" className="text-[#d4af37]">
              ·
            </span>
            <span>Caixas em Decoupage &amp; Vasos</span>
          </div>
        </div>

        {/* Right Featured Showcase Frame */}
        <div className="lg:col-span-7">
          <div className="gilded-frame h-full">
            <div className="gilded-frame-inner relative aspect-[16/10] h-full w-full lg:aspect-auto lg:min-h-[430px]">
              <img
                src={HERO_IMAGE}
                alt="Interior do Ateliê Alex com pintura a óleo em moldura dourada sobre cavalete de nogueira e pincéis em bancada"
                referrerPolicy="no-referrer"
                loading="eager"
                className="h-full w-full object-cover"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1f120a]/80 via-[#1f120a]/15 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
                <div>
                  <p className="text-xs tracking-[0.18em] uppercase text-[#d4af37]">
                    Coleção Atual
                  </p>
                  <p className="font-serif-display mt-0.5 text-xl font-medium text-[#f3e9d2] sm:text-2xl">
                    Luz, Veladura &amp; Folha de Ouro
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
