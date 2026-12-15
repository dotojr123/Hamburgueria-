import type { CartItem, KitchenLocation, MenuAddon, MenuItem } from '../types';

export const ASSETS = {
  clipA:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261212_185835_f1253cbc-996a-490c-905d-677c6da14425.mp4',
  clipB:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261212_185836_305ff7ff-0eaa-40a9-8ebd-80013923a8f3.mp4',
  clipC:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261212_185838_789c527a-dfa7-4c0e-b4c7-0dfcd9f9d5cc.mp4',
  startStill:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261212_185633_233ef90f-8e7e-4053-b048-5912caa9ab42.png&w=1920&q=85',
  lineupPlate:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261212_185641_f515eecd-aa12-4321-bd19-745355e006db.png&w=1920&q=85',
};

export function formatBRL(value: number): string {
  return `R$ ${value.toFixed(2).replace('.', ',')}`;
}

export const MENU_ADDONS: MenuAddon[] = [
  { id: 'addon-cheddar', name: 'Cheddar Maturado Extra', price: 6.0 },
  { id: 'addon-bacon', name: 'Bacon Artesanal Defumado', price: 9.5 },
  { id: 'addon-truffle', name: 'Aioli de Trufa Negra', price: 8.0 },
  { id: 'addon-onions', name: 'Geleia de Chalota Tostada', price: 5.5 },
  { id: 'addon-jalapeno', name: 'Jalapeños Tostados', price: 4.5 },
];

export const BURGERS: MenuItem[] = [
  {
    id: 'burger-classic',
    slug: 'classic',
    category: 'burgers',
    name: 'Clássico Smash',
    shortTag: 'CLÁSSICO',
    tagline: 'Duplo blend maturado a seco, crosta rendada e molho da casa.',
    description:
      'Dois discos de 90g de acém e peito maturados a seco, prensados na chapa de ferro a 260°C até formar bordas rendadas e crocantes, com cheddar americano, picles artesanais fermentados a frio, alface americana picada, cebola branca e molho Ember no brioche de batata tostado.',
    price: 39.0,
    calories: 780,
    prepMinutes: 8,
    dietTag: 'Duplo Bovino',
    allergens: ['Glúten', 'Lactose', 'Ovo', 'Mostarda'],
    ingredients: [
      'Duplo Blend Acém & Peito Maturado',
      'Cheddar Americano Cremoso',
      'Molho Ember da Casa',
      'Picles Fermentados em Barril',
      'Alface Americana & Cebola Branca',
      'Brioche de Batata Tostado na Manteiga',
    ],
    image: '/src/assets/images/burger_classic_smash_1797301306646.jpg',
    variant3d: 'classic',
    featured: true,
    supportsPattyCount: true,
  },
  {
    id: 'burger-bacon',
    slug: 'bacon',
    category: 'burgers',
    name: 'Bacon Defumado Smash',
    shortTag: 'BACON',
    tagline: 'Bacon grosso em lenha de macieira, duplo cheddar e glacê de mostarda.',
    description:
      'Dois smash burgers crocantes coroados com fatias generosas de bacon artesanal defumado em lenha de macieira, duplo cheddar maturado, cebolas caramelizadas lentamente e glacê de mostarda rústica no brioche selado na manteiga.',
    price: 44.0,
    calories: 910,
    prepMinutes: 9,
    dietTag: 'Duplo Bovino',
    allergens: ['Glúten', 'Lactose', 'Ovo', 'Mostarda'],
    ingredients: [
      'Duplo Blend Bovino Maturado',
      'Bacon Grosso Defumado em Macieira',
      'Cheddar Maturado Duplo',
      'Cebolas Doces Caramelizadas',
      'Glacê de Mostarda Defumada',
      'Brioche de Batata Tostado',
    ],
    image: '/src/assets/images/burger_classic_smash_1797301306646.jpg',
    variant3d: 'bacon',
    featured: true,
    supportsPattyCount: true,
  },
  {
    id: 'burger-truffle',
    slug: 'truffle',
    category: 'burgers',
    name: 'Cogumelos & Trufa Smash',
    shortTag: 'TRUFADO',
    tagline: 'Cogumelos silvestres assados, queijo Gruyère e aioli de trufa negra.',
    description:
      'Nosso protagonista da vitrine: dois smash burgers com crosta intensa cobertos por queijo Gruyère derretido, cogumelos frescos salteados na manteiga de garrafa, confit de chalotas tostadas e emulsão rica de trufa negra Périgord.',
    price: 49.0,
    calories: 840,
    prepMinutes: 10,
    dietTag: 'Duplo Bovino',
    allergens: ['Glúten', 'Lactose', 'Ovo'],
    ingredients: [
      'Duplo Blend Bovino Maturado',
      'Queijo Gruyère Maturado em Caverna',
      'Mix de Cogumelos Silvestres Assados',
      'Aioli de Trufa Negra Périgord',
      'Chalotas Tostadas & Cebolinha',
      'Brioche de Batata Tostado',
    ],
    image: '/src/assets/images/burger_truffle_mushroom_1797301307429.jpg',
    variant3d: 'truffle',
    featured: true,
    supportsPattyCount: true,
  },
  {
    id: 'burger-chicken',
    slug: 'chicken',
    category: 'burgers',
    name: 'Frango Crocante da Casa',
    shortTag: 'FRANGO',
    tagline: 'Sobrecoxa marinada 24h no buttermilk, crosta estaladiça e mel picante.',
    description:
      'Sobrecoxa de frango caipira marinada por 24 horas em buttermilk temperado, empanada na hora para máxima crocância, servida com salada cremosa de ervas, picles grossos da casa e glacê de mel silvestre com mostarda picante.',
    price: 41.0,
    calories: 760,
    prepMinutes: 10,
    dietTag: 'Frango Crocante',
    allergens: ['Glúten', 'Lactose', 'Ovo', 'Mostarda'],
    ingredients: [
      'Sobrecoxa Empanada no Buttermilk',
      'Mel Silvestre & Mostarda Picante',
      'Coleslaw Fresco com Endro e Ervas',
      'Picles Artesanais Grossos',
      'Brioche de Batata Tostado',
    ],
    image: '/src/assets/images/burger_crispy_chicken_1797301309557.jpg',
    variant3d: 'chicken',
    featured: true,
    supportsPattyCount: false,
  },
  {
    id: 'burger-fire',
    slug: 'fire',
    category: 'burgers',
    name: 'Jalapeño Fogo Smash',
    shortTag: 'FOGO',
    tagline: 'Jalapeños na brasa, queijo Pepper Jack, chalotas crocantes e glacê chili.',
    description:
      'Dois discos prensados com pimenta calabresa moída, queijo Pepper Jack derretido, rodelas de jalapeño tostadas na chapa, chalotas fritas super crocantes e nosso glacê defumado de pimenta Ember.',
    price: 43.0,
    calories: 820,
    prepMinutes: 9,
    dietTag: 'Picante',
    allergens: ['Glúten', 'Lactose', 'Ovo'],
    ingredients: [
      'Duplo Smash com Crosta de Pimentas',
      'Queijo Pepper Jack Derretido',
      'Jalapeños Tostados na Brasa',
      'Chalotas Fritas Crocantes',
      'Glacê Chili Defumado Ember',
      'Brioche de Batata Tostado',
    ],
    image: '/src/assets/images/burger_jalapeno_fire_1797301307687.jpg',
    variant3d: 'fire',
    featured: true,
    isSpicy: true,
    supportsPattyCount: true,
  },
  {
    id: 'burger-garden',
    slug: 'garden',
    category: 'burgers',
    name: 'Jardim Tostado Smash',
    shortTag: 'JARDIM',
    tagline: 'Smash de portobello e feijão preto, cheddar maturado e aioli de ervas.',
    description:
      'Hambúrguer vegetal de cogumelo portobello assado, alho negro fermentado e grãos tostados prensado na chapa de ferro, finalizado com cheddar (ou opção vegana), cebola roxa em conserva, folhas crocantes e aioli verde.',
    price: 38.0,
    calories: 640,
    prepMinutes: 9,
    dietTag: 'Vegetal',
    allergens: ['Glúten', 'Lactose', 'Ovo', 'Soja'],
    ingredients: [
      'Smash de Portobello & Alho Negro',
      'Cheddar Maturado (ou Fatia Vegana)',
      'Picles de Cebola Roxa',
      'Folhas Verdes & Picles da Casa',
      'Aioli de Ervas Frescas',
      'Brioche de Batata Tostado',
    ],
    image: '/src/assets/images/burger_truffle_mushroom_1797301307429.jpg',
    variant3d: 'garden',
    featured: true,
    isVegetarian: true,
    supportsPattyCount: true,
  },
];

export const SIDES: MenuItem[] = [
  {
    id: 'side-rosemary-fries',
    slug: 'rosemary-tallow-fries',
    category: 'sides',
    name: 'Fritas com Alecrim & Flor de Sal',
    tagline: 'Batatas Asterix duplamente fritas, alecrim crocante e aioli trufado.',
    description:
      'Batatas selecionadas cortadas à mão com casca, branqueadas e fritas em duas temperaturas até ficarem vítreas por fora e macias por dentro, finalizadas com alecrim frito, flor de sal e aioli de trufa negra.',
    price: 22.0,
    calories: 440,
    prepMinutes: 6,
    dietTag: 'Porção Crocante',
    allergens: ['Ovo'],
    ingredients: ['Batatas Asterix com Casca', 'Alecrim Frito', 'Flor de Sal', 'Aioli de Trufa Negra'],
    image: '/src/assets/images/sides_rosemary_fries_1797301310169.jpg',
    isVegetarian: true,
    sizes: [
      { label: 'Individual', priceDelta: 0 },
      { label: 'Para Compartilhar', priceDelta: 10.0 },
    ],
  },
  {
    id: 'side-cheese-fries',
    slug: 'ember-cheese-fries',
    category: 'sides',
    name: 'Fritas com Banho de Cheddar',
    tagline: 'Nosso cheddar cremoso derretido derramado na hora com cebolinha.',
    description:
      'Nossas fritas duplamente crocantes banhadas no mesmo creme quente de cheddar maturado com toque chili da narrativa Ember & Bun, finalizadas com jalapeños em conserva e cebolinha fresca.',
    price: 28.0,
    calories: 610,
    prepMinutes: 7,
    dietTag: 'Porção Crocante',
    allergens: ['Lactose', 'Ovo'],
    ingredients: ['Fritas Duplamente Crocantes', 'Creme Quente de Cheddar', 'Jalapeños', 'Cebolinha'],
    image: '/src/assets/images/sides_rosemary_fries_1797301310169.jpg',
    isVegetarian: true,
    isSpicy: true,
    sizes: [
      { label: 'Individual', priceDelta: 0 },
      { label: 'Para Compartilhar', priceDelta: 12.0 },
    ],
  },
  {
    id: 'side-onion-rings',
    slug: 'charred-onion-stack',
    category: 'sides',
    name: 'Anéis de Cebola na Chapa',
    tagline: 'Cebolas doces empanadas em massa leve de cerveja âmbar e molho Ember.',
    description:
      'Anéis grossos de cebola doce mergulhados em massa gelada de cerveja artesanal âmbar, fritos na hora e acompanhados do molho defumado Ember.',
    price: 24.0,
    calories: 490,
    prepMinutes: 6,
    dietTag: 'Porção Crocante',
    allergens: ['Glúten', 'Ovo'],
    ingredients: ['Cebolas Doces Selecionadas', 'Massa de Cerveja Âmbar', 'Molho Ember da Casa'],
    image: '/src/assets/images/sides_rosemary_fries_1797301310169.jpg',
    isVegetarian: true,
    sizes: [
      { label: 'Individual', priceDelta: 0 },
      { label: 'Torre para Mesa', priceDelta: 10.0 },
    ],
  },
  {
    id: 'side-pickles',
    slug: 'fermented-crinkle-pickles',
    category: 'sides',
    name: 'Picles Fermentados da Casa',
    tagline: 'Pepinos japoneses curados a frio com endro fresco, mostarda e alho.',
    description:
      'Pepinos ondulados crocantes fermentados a frio em barril de carvalho com endro fresco, sementes de mostarda tostadas e alho.',
    price: 16.0,
    calories: 60,
    prepMinutes: 2,
    dietTag: 'Porção Crocante',
    allergens: ['Mostarda'],
    ingredients: ['Pepinos Ondulados', 'Endro Fresco', 'Sementes de Mostarda', 'Salmoura de Alho'],
    image: '/src/assets/images/sides_rosemary_fries_1797301310169.jpg',
    isVegetarian: true,
  },
];

export const DRINKS: MenuItem[] = [
  {
    id: 'drink-bourbon-shake',
    slug: 'salted-bourbon-caramel-shake',
    category: 'drinks',
    name: 'Milkshake Caramelo Salgado & Baunilha',
    tagline: 'Creme de baunilha artesanal, caramelo tostado e merengue maçaricado.',
    description:
      'Batido espesso com sorvete artesanal de baunilha, redução sem álcool de caramelo salgado estilo bourbon com flor de sal e cobertura de marshmallow maçaricado na hora.',
    price: 24.0,
    calories: 580,
    prepMinutes: 4,
    dietTag: 'Bebida da Casa',
    allergens: ['Lactose', 'Ovo'],
    ingredients: ['Creme Artesanal de Baunilha', 'Caramelo Salgado', 'Flor de Sal', 'Merengue Maçaricado'],
    image: '/src/assets/images/drinks_craft_shakes_1797301308684.jpg',
    isVegetarian: true,
    sizes: [
      { label: '350 ml', priceDelta: 0 },
      { label: '480 ml', priceDelta: 6.0 },
    ],
  },
  {
    id: 'drink-smoked-cola',
    slug: 'house-smoked-cola',
    category: 'drinks',
    name: 'Cola Artesanal Defumada',
    tagline: 'Anis-estrelado, casca de laranja tostada, noz de cola e açúcar mascavo.',
    description:
      'Refrigerante botânico produzido em pequenos lotes na cozinha com extrato de noz de cola, anis-estrelado, canela, casca de laranja-pera tostada e água com gás mineral.',
    price: 16.0,
    calories: 140,
    prepMinutes: 2,
    dietTag: 'Bebida da Casa',
    allergens: [],
    ingredients: ['Noz de Cola', 'Anis-Estrelado', 'Laranja Tostada', 'Açúcar Demerara'],
    image: '/src/assets/images/drinks_craft_shakes_1797301308684.jpg',
    isVegetarian: true,
    sizes: [
      { label: '350 ml', priceDelta: 0 },
      { label: '480 ml', priceDelta: 4.0 },
    ],
  },
  {
    id: 'drink-vanilla-shake',
    slug: 'charred-vanilla-bean-shake',
    category: 'drinks',
    name: 'Milkshake Baunilha Tostada & Malte',
    tagline: 'Fava de baunilha de Madagascar, manteiga tostada e chantilly fresco.',
    description:
      'Sorvete cremoso de fava de baunilha batido com leite em pó tostado, malte de cevada e manteiga noisette.',
    price: 22.0,
    calories: 540,
    prepMinutes: 4,
    dietTag: 'Bebida da Casa',
    allergens: ['Lactose', 'Glúten'],
    ingredients: ['Fava de Baunilha Madagascar', 'Creme Gelado', 'Malte & Manteiga Tostada'],
    image: '/src/assets/images/drinks_craft_shakes_1797301308684.jpg',
    isVegetarian: true,
    sizes: [
      { label: '350 ml', priceDelta: 0 },
      { label: '480 ml', priceDelta: 6.0 },
    ],
  },
  {
    id: 'drink-yuzu-cooler',
    slug: 'hibiscus-yuzu-cooler',
    category: 'drinks',
    name: 'Soda de Hibisco & Yuzu',
    tagline: 'Cítrico japonês yuzu, infusão de hibisco, gengibre e gelo triturado.',
    description:
      'Bebida cítrica refrescante feita com suco de yuzu prensado a frio, infusão intensa de flores de hibisco e névoa de gengibre fresco.',
    price: 18.0,
    calories: 95,
    prepMinutes: 2,
    dietTag: 'Bebida da Casa',
    allergens: [],
    ingredients: ['Yuzu Prensado a Frio', 'Infusão de Hibisco', 'Gengibre Fresco', 'Água Gaseificada'],
    image: '/src/assets/images/drinks_craft_shakes_1797301308684.jpg',
    isVegetarian: true,
    sizes: [
      { label: '350 ml', priceDelta: 0 },
      { label: '480 ml', priceDelta: 4.0 },
    ],
  },
];

export const ALL_MENU_ITEMS: MenuItem[] = [...BURGERS, ...SIDES, ...DRINKS];

export const KITCHEN_LOCATIONS: KitchenLocation[] = [
  {
    id: 'foundry',
    name: 'Cozinha Matriz Jardins',
    neighborhood: 'Jardins · São Paulo',
    address: 'Rua Haddock Lobo, 1418',
    city: 'São Paulo, SP · 01414-002',
    phone: '(11) 3088-0194',
    hours: 'Todos os dias · 11h30 às 23h30',
    seating: '42 lugares no balcão de pedra e salão',
    prepWait: '8–12 min retirada',
  },
  {
    id: 'arts',
    name: 'Balcão Pinheiros',
    neighborhood: 'Pinheiros · São Paulo',
    address: 'Rua dos Pinheiros, 920',
    city: 'São Paulo, SP · 05422-001',
    phone: '(11) 3088-0148',
    hours: 'Ter–Dom · 12h00 às 00h00',
    seating: '28 lugares entre pátio e chapa aberta',
    prepWait: '10–14 min retirada',
  },
  {
    id: 'waterfront',
    name: 'Galpão Vila Madalena',
    neighborhood: 'Vila Madalena · São Paulo',
    address: 'Rua Aspicuelta, 540, Box 4',
    city: 'São Paulo, SP · 05433-011',
    phone: '(11) 3088-0172',
    hours: 'Todos os dias · 11h00 às 22h30',
    seating: 'Terraço compartilhado e balcão expresso',
    prepWait: '6–10 min retirada',
  },
];

export const FREE_DELIVERY_THRESHOLD = 90;
export const TAX_RATE = 0.05;
export const STANDARD_DELIVERY_FEE = 12.0;

export function getPattyDelta(pattyCount?: 'Single' | 'Double' | 'Triple'): number {
  if (pattyCount === 'Single') return -8.0;
  if (pattyCount === 'Triple') return 11.0;
  return 0;
}

export function calculateItemUnitPrice(
  basePrice: number,
  options?: {
    pattyCount?: 'Single' | 'Double' | 'Triple';
    sizeDelta?: number;
    addons?: MenuAddon[];
  }
): number {
  const pattyDelta = getPattyDelta(options?.pattyCount);
  const sizeDelta = options?.sizeDelta ?? 0;
  const addonsTotal = (options?.addons ?? []).reduce((sum, a) => sum + a.price, 0);
  return Math.max(1, Number((basePrice + pattyDelta + sizeDelta + addonsTotal).toFixed(2)));
}

export interface CartSummary {
  itemCount: number;
  subtotal: number;
  discount: number;
  tax: number;
  deliveryFee: number;
  total: number;
  freeDeliveryRemaining: number;
}

export function calculateCartSummary(
  items: CartItem[],
  fulfillment: 'pickup' | 'delivery',
  promoCode = ''
): CartSummary {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = Number(
    items.reduce((sum, item) => sum + item.basePrice * item.quantity, 0).toFixed(2)
  );
  const normalizedCode = promoCode.trim().toUpperCase();
  const discount =
    normalizedCode === 'EMBER10' && subtotal > 0
      ? Number((subtotal * 0.1).toFixed(2))
      : 0;
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const tax = Number((discountedSubtotal * TAX_RATE).toFixed(2));
  const qualifiesFreeDelivery = subtotal >= FREE_DELIVERY_THRESHOLD;
  const deliveryFee =
    fulfillment === 'delivery' && subtotal > 0 && !qualifiesFreeDelivery
      ? STANDARD_DELIVERY_FEE
      : 0;
  const total = Number((discountedSubtotal + tax + deliveryFee).toFixed(2));
  const freeDeliveryRemaining = Math.max(
    0,
    Number((FREE_DELIVERY_THRESHOLD - subtotal).toFixed(2))
  );

  return {
    itemCount,
    subtotal,
    discount,
    tax,
    deliveryFee,
    total,
    freeDeliveryRemaining,
  };
}

export function filterMenuItems(
  items: MenuItem[],
  filter: string,
  sort: 'featured' | 'price-asc' | 'price-desc' = 'featured'
): MenuItem[] {
  const filtered =
    filter === 'All' || filter === 'Todos'
      ? items
      : items.filter((item) => item.dietTag === filter);

  const copy = [...filtered];
  if (sort === 'price-asc') {
    copy.sort((a, b) => a.price - b.price);
  } else if (sort === 'price-desc') {
    copy.sort((a, b) => b.price - a.price);
  }
  return copy;
}

export interface CheckoutFormInput {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  fulfillment: 'pickup' | 'delivery';
  deliveryAddress: string;
}

export function validateCheckoutForm(
  input: CheckoutFormInput
): Partial<Record<keyof CheckoutFormInput, string>> {
  const errors: Partial<Record<keyof CheckoutFormInput, string>> = {};
  if (!input.customerName.trim() || input.customerName.trim().length < 2) {
    errors.customerName = 'Informe seu nome completo.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.customerEmail.trim())) {
    errors.customerEmail = 'Informe um e-mail válido.';
  }
  const digits = input.customerPhone.replace(/\D/g, '');
  if (digits.length < 8) {
    errors.customerPhone = 'Informe um telefone válido com DDD.';
  }
  if (
    input.fulfillment === 'delivery' &&
    (!input.deliveryAddress.trim() || input.deliveryAddress.trim().length < 6)
  ) {
    errors.deliveryAddress = 'O endereço de entrega é obrigatório.';
  }
  return errors;
}

export interface CateringInquiryInput {
  name: string;
  email: string;
  guests: string;
  eventDate: string;
  message: string;
}

export function validateCateringInquiry(
  input: CateringInquiryInput
): Partial<Record<keyof CateringInquiryInput, string>> {
  const errors: Partial<Record<keyof CateringInquiryInput, string>> = {};
  if (!input.name.trim()) errors.name = 'Nome é obrigatório.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    errors.email = 'Informe um e-mail válido.';
  }
  const guestCount = Number(input.guests);
  if (!Number.isFinite(guestCount) || guestCount < 10) {
    errors.guests = 'O mínimo para eventos é de 10 convidados.';
  }
  if (!input.eventDate.trim()) errors.eventDate = 'Selecione a data do evento.';
  return errors;
}
