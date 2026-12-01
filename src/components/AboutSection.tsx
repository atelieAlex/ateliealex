import {ARTIST_PORTRAIT} from '../data/products';

interface AboutSectionProps {
  onOpenPresentation?: () => void;
}

export function AboutSection({onOpenPresentation}: AboutSectionProps) {
  return (
    <section id="sobre" className="border-b border-[#d4af37]/20 py-16 sm:py-24">
      <div className="mx-auto grid max-w-6xl items-stretch gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
        {/* Portrait Column */}
        <div className="lg:col-span-5">
          <div className="gilded-frame h-full">
            <div className="gilded-frame-inner relative aspect-[3/4] h-full w-full">
              <img
                src={ARTIST_PORTRAIT}
                alt="Retrato da artista Alex segurando paleta e pincel em seu ateliê de madeira escura"
                referrerPolicy="no-referrer"
                loading="lazy"
                className="h-full w-full object-cover object-top"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1f120a]/60 via-transparent to-transparent"
                aria-hidden="true"
              />
            </div>
          </div>
          <p className="mt-3 text-xs italic text-[#cbbca0]">
            Alex no ateliê — do compromisso com a Justiça no Acre às artes plásticas.
          </p>
        </div>

        {/* Editorial Biography & Craftsmanship Process */}
        <div className="flex flex-col justify-center lg:col-span-7">
          <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#d4af37]">
            Sobre a Artista
          </p>

          <h2
            className="font-serif-display mt-3 text-3xl font-semibold leading-tight text-[#f3e9d2] sm:text-4xl"
            style={{textWrap: 'balance'}}
          >
            Sejam muito bem-vindos ao meu ateliê
          </h2>

          <div className="mt-6 max-w-prose space-y-5 text-base leading-relaxed text-[#cbbca0]">
            <p className="first-letter:font-serif-display first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-5xl first-letter:font-semibold first-letter:leading-none first-letter:text-[#d4af37]">
              Durante décadas, a minha vida foi guiada pelas leis, pelos tribunais e pelo
              compromisso com a Justiça no nosso querido Acre. Como advogada, juíza do TRE-AC e
              presidente da ABMCJ-AC, aprendi que cada história merece ser ouvida com sensibilidade,
              ética e dedicação.
            </p>
            <p>
              Hoje, vivo um novo e encantador capítulo. Troquei a rotina dos processos pelo silêncio
              criativo das pinceladas — criando pinturas a óleo, peças em vidro pintadas à mão,
              caixas em decoupage e vasos feitos com calma, história e propósito.
            </p>
          </div>

          {onOpenPresentation && (
            <div className="mt-6">
              <button
                type="button"
                onClick={onOpenPresentation}
                className="inline-flex h-10 cursor-pointer items-center rounded-sm border border-[#d4af37]/45 bg-[#352013] px-5 text-xs font-medium text-[#f5e6a8] transition-colors hover:border-[#f5e6a8] hover:bg-[#4c2f1a]"
              >
                Ler apresentação completa do ateliê →
              </button>
            </div>
          )}

          {/* Hairline separated Craftsmanship Pillars */}
          <div className="mt-9 grid grid-cols-1 gap-6 border-t border-[#d4af37]/25 pt-8 sm:grid-cols-3">
            <div>
              <p className="font-serif-display text-lg font-semibold text-[#f5e6a8]">
                01. Pinturas a Óleo
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#cbbca0]">
                Óleo sobre tela com camadas translúcidas e empasto expressivo de longa duração.
              </p>
            </div>
            <div>
              <p className="font-serif-display text-lg font-semibold text-[#f5e6a8]">
                02. Caixas em Decoupage
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#cbbca0]">
                Madeiras nobres seladas com verniz acetinado, folha de ouro e veludo interno.
              </p>
            </div>
            <div>
              <p className="font-serif-display text-lg font-semibold text-[#f5e6a8]">
                03. Vidros &amp; Vasos
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#cbbca0]">
                Peças em vidro pintadas à mão e vasos criados com afeto para cada ambiente.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
