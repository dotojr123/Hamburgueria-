export type RoutePath =
  | '/'
  | '/burgers'
  | `/burgers/${string}`
  | '/sides'
  | '/drinks'
  | '/3d-lab'
  | '/craft'
  | '/locations'
  | '/order'
  | '/portfolio';

export type MenuCategory = 'burgers' | 'sides' | 'drinks';

export type BurgerDietTag = 'Duplo Bovino' | 'Frango Crocante' | 'Vegetal' | 'Picante';

export type BurgerVariantId = 'classic' | 'bacon' | 'truffle' | 'chicken' | 'fire' | 'garden';

export interface MenuAddon {
  id: string;
  name: string;
  price: number;
}

export interface MenuItem {
  id: string;
  slug: string;
  category: MenuCategory;
  name: string;
  shortTag?: string;
  tagline: string;
  description: string;
  price: number;
  calories: number;
  prepMinutes: number;
  dietTag: BurgerDietTag | 'Porção Crocante' | 'Bebida da Casa';
  allergens: string[];
  ingredients: string[];
  image: string;
  imageCropPosition?: string;
  variant3d?: BurgerVariantId;
  featured?: boolean;
  isSpicy?: boolean;
  isVegetarian?: boolean;
  supportsPattyCount?: boolean;
  sizes?: { label: string; priceDelta: number }[];
}

export interface CartItem {
  cartKey: string;
  itemId: string;
  slug: string;
  name: string;
  category: MenuCategory;
  image: string;
  basePrice: number;
  pattyCount?: 'Single' | 'Double' | 'Triple';
  sizeLabel?: string;
  addons: MenuAddon[];
  quantity: number;
  notes?: string;
}

export interface OrderRecord {
  orderNumber: string;
  createdAt: string;
  fulfillment: 'pickup' | 'delivery';
  kitchenName: string;
  pickupWindow: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress?: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  tax: number;
  deliveryFee: number;
  total: number;
}

export interface KitchenLocation {
  id: string;
  name: string;
  neighborhood: string;
  address: string;
  city: string;
  phone: string;
  hours: string;
  seating: string;
  prepWait: string;
}
