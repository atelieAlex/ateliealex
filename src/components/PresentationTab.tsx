import {ArrowLeft, ArrowRight} from 'lucide-react';
import {ARTIST_PORTRAIT} from '../data/products';

interface PresentationTabProps {
  onExploreGallery: () => void;
  onGoToContact: () => void;
}

export function PresentationTab({onExploreGallery, onGoToContact}: PresentationTabProps) {
  return (
    <section className="min-h-[calc(100vh-6.25rem)] pt-10 pb-20 sm:pt-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top Breadcrumb / Back Action */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-[#d4af37]/20 pb-5">
          <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#d4af37]">
            Apresentação · Ateliê Alex
          </p>

          <button
            type="button"
            onClick={onExploreGallery}
            className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-sm border border-[#d4af37]/40 bg-[#352013] px-4 text-xs font-medium text-[#f3e9d2] transition-colors hover:border-[#f5e6a8] hover:bg-[#4c2f1a]"
          >
            <ArrowLeft className="h-4 w-4 text-[#d4af37]" aria-hidden="true" />
            <span>Voltar à Galeria</span>
          </button>
        </div>

        {/* Main 2-Column Editorial Story */}
        <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <div className="gilded-frame h-full">
              <div className="gilded-frame-inner relative aspect-[3/4] h-full w-full">
                <img
                  src={ARTIST_PORTRAIT}
                  alt="Retrato da artista Alex em seu ateliê com paleta e pincel"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-top"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1f120a]/70 via-transparent to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="text-[11px] tracking-[0.2em] uppercase text-[#d4af37]">
                    Trajetória &amp; Ofício
                  </p>
                  <p className="font-serif-display mt-0.5 text-xl font-medium text-[#f3e9d2]">
                    Acre · Da Magistratura às Artes Plásticas
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-center lg:col-span-7">
            <h1
              className="font-serif-display text-4xl font-semibold leading-tight text-[#f3e9d2] sm:text-5xl"
              style={{textWrap: 'balance'}}
            >
              Sejam muito bem-vindos ao{' '}
              <span className="text-gold-gradient italic">meu ateliê!</span>
            </h1>

            <div className="mt-7 max-w-prose space-y-5 text-base leading-[1.78] text-[#e7dac0]">
              <p className="first-letter:font-serif-display first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-5xl first-letter:font-semibold first-letter:leading-none first-letter:text-[#d4af37]">
                Durante décadas, a minha vida foi guiada pelas leis, pelos tribunais e pelo
                compromisso com a Justiça no nosso querido Acre. Como advogada, juíza do TRE-AC e
                presidente da ABMCJ-AC, aprendi que cada história merece ser ouvida com
                sensibilidade, ética e dedicação.
              </p>

              <p>
                Hoje, vivo um novo e encantador capítulo. Troquei a rotina dos processos pelo
                silêncio criativo das pinceladas, descobrindo nas artes plásticas e no artesanato
                uma nova forma de expressar tudo o que carrego na alma.
              </p>

              <p>
                Aqui neste espaço, vou compartilhar com vocês um pouco desse universo: pinturas a
                óleo, peças em vidro pintadas à mão, caixas em decoupage e vasos criados com afeto e
                atenção a cada detalhe.
              </p>

              <p className="font-serif-display text-xl italic text-[#f5e6a8]">
                Que este perfil seja um ponto de encontro para quem aprecia a arte feita à mão, com
                calma, história e propósito. Sintam-se em casa.
              </p>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onExploreGallery}
                className="btn-gold inline-flex h-12 cursor-pointer items-center gap-2.5 rounded-sm px-7 text-sm font-semibold tracking-wide"
              >
                <span>Explorar Obras Disponíveis</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onGoToContact}
                className="inline-flex h-12 cursor-pointer items-center rounded-sm border border-[#d4af37]/40 bg-[#3e2615]/55 px-6 text-sm font-medium text-[#f3e9d2] transition-colors hover:border-[#d4af37] hover:bg-[#3e2615]"
              >
                Falar com o Ateliê
              </button>
            </div>
          </div>
        </div>

        {/* 4 Artistic Expressions Strip */}
        <div className="mt-16 grid grid-cols-1 gap-8 border-t border-[#d4af37]/25 pt-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-serif-display text-xl font-semibold text-[#f5e6a8]">
              01. Pinturas a Óleo
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#cbbca0]">
              Telas autorais trabalhadas com calma, veladuras clássicas e camadas expressivas em
              espátula.
            </p>
          </div>
          <div>
            <p className="font-serif-display text-xl font-semibold text-[#f5e6a8]">
              02. Vidro Pintado à Mão
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#cbbca0]">
              Peças decorativas translúcidas pintadas manualmente com traços delicados e cura
              protetora.
            </p>
          </div>
          <div>
            <p className="font-serif-display text-xl font-semibold text-[#f5e6a8]">
              03. Caixas em Decoupage
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#cbbca0]">
              Madeiras nobres revestidas com gravuras clássicas, pátinas envelhecidas e folha de
              ouro.
            </p>
          </div>
          <div>
            <p className="font-serif-display text-xl font-semibold text-[#f5e6a8]">
              04. Vasos Artesanais
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#cbbca0]">
              Objetos esculturais criados com afeto para acolher flores, luz natural e memória.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
