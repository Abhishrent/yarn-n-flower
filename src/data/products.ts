export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice: number | null;
  emoji: string;
  color: string;
  description: string;
  tags: string[];
  badge: string | null;
}

export interface Category {
  id: string;
  label: string;
  emoji: string;
}

export const products: Product[] = [
  // ── Flowers ──────────────────────────────────────────────
  {
    id: 'fl-001',
    name: 'Blush Rose Bouquet',
    category: 'flowers',
    price: 28,
    originalPrice: null,
    emoji: '🌸',
    color: '#f5c6cb',
    description: 'A timeless bouquet of six handcrafted blush roses. Perfect for gifting or home décor.',
    tags: ['bouquet', 'roses', 'gift'],
    badge: 'Bestseller',
  },
  {
    id: 'fl-002',
    name: 'Sunflower Bunch',
    category: 'flowers',
    price: 22,
    originalPrice: null,
    emoji: '🌻',
    color: '#fde68a',
    description: 'Bright and cheerful sunflowers that never wilt. Four stems with lush green leaves.',
    tags: ['sunflower', 'yellow', 'decor'],
    badge: 'New',
  },
  {
    id: 'fl-003',
    name: 'Daisy Crown',
    category: 'flowers',
    price: 18,
    originalPrice: 24,
    emoji: '🌼',
    color: '#fef9c3',
    description: 'A delicate daisy crown to wear or display. Made with soft white and yellow cotton.',
    tags: ['daisy', 'crown', 'wearable'],
    badge: 'Sale',
  },
  {
    id: 'fl-004',
    name: 'Lavender Wand',
    category: 'flowers',
    price: 15,
    originalPrice: null,
    emoji: '💜',
    color: '#ddd6fe',
    description: 'Soothing lavender sprigs bundled with a linen ribbon. A fragrant home accent.',
    tags: ['lavender', 'aromatherapy', 'bundle'],
    badge: null,
  },

  // ── Bags ─────────────────────────────────────────────────
  {
    id: 'bg-001',
    name: 'Boho Market Tote',
    category: 'bags',
    price: 48,
    originalPrice: null,
    emoji: '👜',
    color: '#fcd9b2',
    description: 'Roomy and handsome crochet market bag in natural cotton. Folds flat for travel.',
    tags: ['tote', 'market', 'cotton'],
    badge: 'Bestseller',
  },
  {
    id: 'bg-002',
    name: 'Mini Coin Purse',
    category: 'bags',
    price: 14,
    originalPrice: null,
    emoji: '👛',
    color: '#fbcfe8',
    description: 'A sweet little purse with a brass zipper. Just big enough for cards and coins.',
    tags: ['purse', 'mini', 'zipper'],
    badge: null,
  },
  {
    id: 'bg-003',
    name: 'Seaside Bucket Bag',
    category: 'bags',
    price: 56,
    originalPrice: 70,
    emoji: '🧺',
    color: '#a7f3d0',
    description: 'A structured bucket bag with rope handles. Summer-ready and oh-so-stylish.',
    tags: ['bucket', 'summer', 'structured'],
    badge: 'Sale',
  },
  {
    id: 'bg-004',
    name: 'Granny Square Backpack',
    category: 'bags',
    price: 72,
    originalPrice: null,
    emoji: '🎒',
    color: '#c7d2fe',
    description: 'Colourful granny squares stitched into a fully functional backpack. Bold and beautiful.',
    tags: ['backpack', 'granny square', 'colourful'],
    badge: 'New',
  },

  // ── Dolls ─────────────────────────────────────────────────
  {
    id: 'dl-001',
    name: 'Snuggle Bear',
    category: 'dolls',
    price: 32,
    originalPrice: null,
    emoji: '🧸',
    color: '#fde68a',
    description: 'A classic amigurumi teddy bear with safety eyes and a bow tie. Huggable and soft.',
    tags: ['bear', 'amigurumi', 'kids'],
    badge: 'Bestseller',
  },
  {
    id: 'dl-002',
    name: 'Floppy Bunny',
    category: 'dolls',
    price: 28,
    originalPrice: null,
    emoji: '🐰',
    color: '#fce7f3',
    description: 'Long-eared bunny with a fluffy cottontail. A beloved friend for all ages.',
    tags: ['bunny', 'rabbit', 'amigurumi'],
    badge: null,
  },
  {
    id: 'dl-003',
    name: 'Magic Mushroom',
    category: 'dolls',
    price: 20,
    originalPrice: null,
    emoji: '🍄',
    color: '#fecaca',
    description: 'A whimsical red-and-white mushroom doll with a smiley face. Desk art or toy.',
    tags: ['mushroom', 'whimsical', 'decor'],
    badge: 'New',
  },
  {
    id: 'dl-004',
    name: 'Gentle Elephant',
    category: 'dolls',
    price: 35,
    originalPrice: 42,
    emoji: '🐘',
    color: '#e0e7ff',
    description: 'A big-eared elephant with a curly trunk and a patchwork blanket. Lucky charm!',
    tags: ['elephant', 'lucky', 'amigurumi'],
    badge: 'Sale',
  },

  // ── Accessories ───────────────────────────────────────────
  {
    id: 'ac-001',
    name: 'Petal Scrunchie Set',
    category: 'accessories',
    price: 12,
    originalPrice: null,
    emoji: '🎀',
    color: '#fde4ef',
    description: 'Set of three crochet scrunchies in rose, sage, and cream. Hair-friendly & cute.',
    tags: ['scrunchie', 'hair', 'set'],
    badge: null,
  },
  {
    id: 'ac-002',
    name: 'Wildflower Headband',
    category: 'accessories',
    price: 16,
    originalPrice: null,
    emoji: '🌿',
    color: '#d1fae5',
    description: 'A stretchy headband embellished with tiny crochet wildflowers. One size fits all.',
    tags: ['headband', 'flowers', 'wearable'],
    badge: 'Bestseller',
  },
  {
    id: 'ac-003',
    name: 'Bookmark Duo',
    category: 'accessories',
    price: 9,
    originalPrice: null,
    emoji: '📖',
    color: '#fef3c7',
    description: 'Two hand-stitched crochet bookmarks with tassel ends. A reader\'s best friend.',
    tags: ['bookmark', 'reading', 'gift'],
    badge: null,
  },
  {
    id: 'ac-004',
    name: 'Macramé Plant Hanger',
    category: 'accessories',
    price: 24,
    originalPrice: null,
    emoji: '🪴',
    color: '#d9f1e8',
    description: 'A knotted cotton hanger for your favourite indoor plant. Adds boho charm instantly.',
    tags: ['plant', 'hanger', 'macrame', 'home'],
    badge: 'New',
  },
];

export const categories: Category[] = [
  { id: 'all',         label: 'All Items',    emoji: '✨' },
  { id: 'flowers',     label: 'Flowers',      emoji: '🌸' },
  { id: 'bags',        label: 'Bags',         emoji: '👜' },
  { id: 'dolls',       label: 'Dolls',        emoji: '🧸' },
  { id: 'accessories', label: 'Accessories',  emoji: '🎀' },
];
