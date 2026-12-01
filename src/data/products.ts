/**
 * Catálogo de Obras do Ateliê Alex
 *
 * Status suportados:
 * - 'disponivel': visível e liberado para compra na vitrine
 * - 'sob_encomenda': visível e sinalizado como Reservado / Sob Encomenda
 * - 'vendido': marcado como vendido (ou oculto automaticamente conforme configuração)
 * - 'rascunho': visível apenas no painel administrativo
 */

export type ProductCategory = 'pintura' | 'decoupage';
export type BaseProductStatus = 'disponivel' | 'sob_encomenda' | 'vendido' | 'rascunho';
export type EffectiveProductStatus = BaseProductStatus | 'reservado';

export interface Product {
  id: string;
  nome: string;
  categoria: ProductCategory;
  tecnica: string;
  dimensoes: string;
  materiais: string;
  preco: number;
  custo?: number;
  status: BaseProductStatus;
  imagem?: string;
  fotos?: string[];
  svgArtworkId?: 'gold-ochre-study' | 'florentine-inlay-box';
  alt: string;
  descricao: string;
}

export interface StoreSettings {
  hideSoldInStorefront: boolean;
}

export const WHATSAPP_NUMBER = '5568992827744';
export const WHATSAPP_DISPLAY = '(68) 99282-7744';
export const STUDIO_EMAIL = 'contato@ateliealex.com.br';
export const STUDIO_INSTAGRAM = '@ateliealex.arte';

export const HERO_IMAGE = '/src/assets/images/hero_atelier_showcase_1796119874109.jpg';
export const ARTIST_PORTRAIT = '/src/assets/images/artist_alex_portrait_1796119874439.jpg';

export const PRODUCTS: Product[] = [
  // ==========================================
  // PINTURAS A ÓLEO (Peças Únicas)
  // ==========================================
  {
    id: 'oleo-01',
    nome: 'Vereda de Outono em Ouro Velho',
    categoria: 'pintura',
    tecnica: 'Óleo e espátula sobre linho belga',
    dimensoes: '70 × 90 cm',
    materiais:
      'Pigmentos a óleo artesanais, linho belga 420g, verniz dammar acetinado e moldura em madeira maciça com banho dourado.',
    preco: 3450,
    custo: 920,
    status: 'disponivel',
    imagem: '/src/assets/images/oil_autumn_sanctuary_1796119870823.jpg',
    fotos: ['/src/assets/images/oil_autumn_sanctuary_1796119870823.jpg'],
    alt: 'Pintura a óleo com textura em espátula retratando trilha dourada entre árvores de outono em moldura clássica escura e dourada.',
    descricao:
      'Construída em sucessivas camadas de empasto com espátula, esta paisagem investiga a transição da luz crepuscular filtrada pelas copas. Os tons de ocre queimado, âmbar e terra sombra revelam relevo tátil sob iluminação lateral.',
  },
  {
    id: 'oleo-02',
    nome: 'Natureza-Morta com Jarra de Cobre e Romãs',
    categoria: 'pintura',
    tecnica: 'Óleo clássico em veladuras (chiaroscuro)',
    dimensoes: '60 × 75 cm',
    materiais:
      'Óleo sobre tela de algodão cru preparada com gesso tradicional, veladuras em óleo de linhaça purificado e moldura entalhada dourada.',
    preco: 4200,
    custo: 1150,
    status: 'disponivel',
    imagem: '/src/assets/images/oil_baroque_still_life_1796119869816.jpg',
    fotos: ['/src/assets/images/oil_baroque_still_life_1796119869816.jpg'],
    alt: 'Pintura a óleo barroca de jarra de cobre martelado, romãs abertas e trigo dourado sobre mesa de carvalho escuro.',
    descricao:
      'Inspirada nos mestres flamengos do claro-escuro, a composição contrapõe o brilho metálico do cobre martelado ao carmim profundo das romãs e ao dourado seco do trigo sobre madeira envelhecida.',
  },
  {
    id: 'oleo-03',
    nome: 'Horizonte Dourado & Sombra Queimada',
    categoria: 'pintura',
    tecnica: 'Óleo, cera fria e folha de ouro 24k',
    dimensoes: '55 × 70 cm',
    materiais:
      'Pigmento a óleo, médium de cera de abelha, aplicação manual de folha de ouro e chassi de cedro rosa.',
    preco: 2890,
    custo: 780,
    status: 'vendido',
    svgArtworkId: 'gold-ochre-study',
    alt: 'Pintura abstrata a óleo em tons de mogno, ocre e faixas luminosas de folha de ouro sobre tela.',
    descricao:
      'Estudo atmosférico onde campos de terra sombra queimada encontram um horizonte luminoso selado em folha de ouro genuína. Peça única adquirida por coleção particular em São Paulo.',
  },

  // ==========================================
  // CAIXAS EM DECOUPAGE (Edições Únicas)
  // ==========================================
  {
    id: 'caixa-01',
    nome: 'Cofre Botânico Rosas de Provença',
    categoria: 'decoupage',
    tecnica: 'Decoupage botânica e folha de ouro nas bordas',
    dimensoes: '26 × 19 × 11 cm',
    materiais:
      'Caixa em madeira nobre maciça, gravuras botânicas italianas, pátina envelhecida, douração manual e fecho em latão antigo.',
    preco: 580,
    custo: 165,
    status: 'disponivel',
    imagem: '/src/assets/images/decoupage_botanical_box_1796119872283.jpg',
    fotos: ['/src/assets/images/decoupage_botanical_box_1796119872283.jpg'],
    alt: 'Caixa artesanal de madeira escura decorada com decoupage floral de rosas antigas, bordas douradas e fecho em bronze.',
    descricao:
      'Elaborada manualmente ao longo de sete dias de cura entre lixamentos e camadas de verniz acetinado. Ideal para guardar joias, cartas ou relíquias pessoais com presença escultural sobre aparadores.',
  },
  {
    id: 'caixa-02',
    nome: 'Porta-Joias Barroco Arabesco Imperial',
    categoria: 'decoupage',
    tecnica: 'Decoupage em relevo com cantoneiras douradas',
    dimensoes: '30 × 22 × 13 cm',
    materiais:
      'Nogueira tratada, ornamentos em relevo patinado, cantoneiras metálicas douradas à mão e revestimento interno em veludo creme.',
    preco: 740,
    custo: 210,
    status: 'disponivel',
    imagem: '/src/assets/images/decoupage_arabesque_chest_1796119873074.jpg',
    fotos: ['/src/assets/images/decoupage_arabesque_chest_1796119873074.jpg'],
    alt: 'Porta-joias artesanal de nogueira escura com arabescos barrocos dourados, cantoneiras trabalhadas e interior em veludo creme.',
    descricao:
      'Peça de inspiração europeia com cantoneiras em folha metálica brunida e interior forrado em veludo bege com divisórias macias. Cada arabesco é sombreado à mão com betume da Judeia.',
  },
  {
    id: 'caixa-03',
    nome: 'Estela Florentina em Marchetaria & Ouro',
    categoria: 'decoupage',
    tecnica: 'Decoupage geométrica com verniz cristal',
    dimensoes: '24 × 18 × 10 cm',
    materiais:
      'Madeira de imbuia, papel artesanal florentino, filetes dourados à mão, dobradiças em latão escovado e interior em camurça.',
    preco: 490,
    custo: 145,
    status: 'vendido',
    svgArtworkId: 'florentine-inlay-box',
    alt: 'Caixa decorativa de madeira escura com padrão geométrico florentino em marrom, creme e filetes dourados.',
    descricao:
      'Releitura artesanal das antigas caixas florentinas de escrivaninha, combinando geometria simétrica em tons de café, pergaminho e ouro velho. Peça única já entregue.',
  },
];

export function formatCurrencyBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
  }).format(value);
}
