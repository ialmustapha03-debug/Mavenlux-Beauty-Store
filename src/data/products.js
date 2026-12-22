// Temporary Unsplash demo photography; replace these URLs with MavenLux-owned product photos before launch.
const photo = (id, width = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=82`

export const brandArtwork = '/mavenlux.jpeg'

export const storeImages = {
  story: {
    src: photo('photo-1529139574466-a303027c1d8b', 1300),
    alt: 'A considered modest-fashion look in soft neutral tones',
  },
}

export const categories = [
  {
    name: 'Abayas',
    slug: 'abayas',
    description: 'Quietly beautiful pieces, made for every day.',
    image: photo('photo-1585487000160-6ebcfceb0d03', 1000),
  },
  {
    name: 'Women’s Fashion',
    slug: 'womens-fashion',
    description: 'Wearable favourites for the moments that matter.',
    image: photo('photo-1483985988355-763728e1935b', 1000),
  },
  {
    name: 'Accessories',
    slug: 'accessories',
    description: 'Finishing touches with a little something extra.',
    image: photo('photo-1611652022419-a9419f74343d', 1000),
  },
  {
    name: 'Kitchenware',
    slug: 'kitchenware',
    description: 'Thoughtful details for a home you love.',
    image: photo('photo-1490312278390-ab64016e0aa9', 1000),
  },
]

export let products = [
  {
    id: 'noor-abaya',
    name: 'The Noor Abaya',
    category: 'Abayas',
    price: 89000,
    oldPrice: 110000,
    tag: 'Bestseller',
    rating: 4.9,
    reviews: 28,
    colors: ['Black', 'Sand', 'Olive'],
    sizes: ['S', 'M', 'L', 'XL'],
    inStock: true,
    featured: true,
    createdAt: '2026-03-08',
    description:
      'An easy, elegant layer with a fluid drape and considered details. The Noor is made to move with you from slow mornings to special evenings.',
    images: [
      photo('photo-1585487000160-6ebcfceb0d03', 1100),
      photo('photo-1539109136881-3be0616acf4b', 1100),
      photo('photo-1529139574466-a303027c1d8b', 1100),
    ],
  },
  {
    id: 'amara-linen-abaya',
    name: 'Amara Linen Abaya',
    category: 'Abayas',
    price: 96000,
    tag: 'New',
    rating: 4.8,
    reviews: 12,
    colors: ['Cream', 'Terracotta'],
    sizes: ['S', 'M', 'L', 'XL'],
    inStock: true,
    featured: true,
    createdAt: '2026-05-22',
    description:
      'Lightweight linen-blend fabric and a soft, relaxed silhouette give this abaya its effortless feel. Finished with subtle tonal detailing.',
    images: [
      photo('photo-1539109136881-3be0616acf4b', 1100),
      photo('photo-1529139574466-a303027c1d8b', 1100),
    ],
  },
  {
    id: 'satin-evening-dress',
    name: 'Satin Evening Dress',
    category: 'Women’s Fashion',
    price: 74500,
    oldPrice: 89000,
    tag: 'A little lovely',
    rating: 4.7,
    reviews: 19,
    colors: ['Rose', 'Midnight'],
    sizes: ['XS', 'S', 'M', 'L'],
    inStock: true,
    featured: true,
    createdAt: '2026-04-04',
    description:
      'A graceful satin finish and flattering, easy fit make this the one you will reach for when the occasion calls for something special.',
    images: [
      photo('photo-1566174053879-31528523f8ae', 1100),
      photo('photo-1529139574466-a303027c1d8b', 1100),
    ],
  },
  {
    id: 'everyday-muse-set',
    name: 'Everyday Muse Set',
    category: 'Women’s Fashion',
    price: 62500,
    rating: 4.8,
    reviews: 16,
    colors: ['Oat', 'Blush'],
    sizes: ['S', 'M', 'L', 'XL'],
    inStock: true,
    featured: true,
    createdAt: '2026-02-14',
    description:
      'A beautifully simple two-piece set with a relaxed fit and soft hand-feel. Made for days when getting dressed should feel effortless.',
    images: [
      photo('photo-1483985988355-763728e1935b', 1100),
      photo('photo-1551232864-3f0890e580d9', 1100),
    ],
  },
  {
    id: 'soft-days-blouse',
    name: 'Soft Days Blouse',
    category: 'Women’s Fashion',
    price: 42000,
    tag: 'New',
    rating: 4.6,
    reviews: 8,
    colors: ['Ivory', 'Sky'],
    sizes: ['XS', 'S', 'M', 'L'],
    inStock: true,
    featured: false,
    createdAt: '2026-06-02',
    description:
      'A soft, versatile blouse with delicate finishing and a relaxed shape. Pair it with your favourite denim or dress it up for the evening.',
    images: [
      photo('photo-1551232864-3f0890e580d9', 1100),
      photo('photo-1483985988355-763728e1935b', 1100),
    ],
  },
  {
    id: 'everyday-tote',
    name: 'The Everyday Tote',
    category: 'Accessories',
    price: 38500,
    rating: 4.9,
    reviews: 21,
    colors: ['Tan', 'Chocolate'],
    sizes: ['One size'],
    inStock: true,
    featured: true,
    createdAt: '2026-03-18',
    description:
      'Room for all the little things. This versatile everyday tote brings a timeless silhouette and thoughtful storage to your daily routine.',
    images: [
      photo('photo-1590874103328-eac38a683ce7', 1100),
      photo('photo-1584917865442-de89df76afd3', 1100),
    ],
  },
  {
    id: 'golden-hour-earrings',
    name: 'Golden Hour Earrings',
    category: 'Accessories',
    price: 18500,
    oldPrice: 22000,
    rating: 4.8,
    reviews: 33,
    colors: ['Gold'],
    sizes: ['One size'],
    inStock: true,
    featured: false,
    createdAt: '2026-01-30',
    description:
      'A warm, delicate accent that catches the light beautifully. An easy finishing touch for everyday looks and dressed-up moments alike.',
    images: [
      photo('photo-1611652022419-a9419f74343d', 1100),
      photo('photo-1630019852942-f89202989a59', 1100),
    ],
  },
  {
    id: 'luna-ceramic-set',
    name: 'Luna Ceramic Set',
    category: 'Kitchenware',
    price: 38000,
    tag: 'Small batch',
    rating: 4.9,
    reviews: 14,
    colors: ['Ivory'],
    sizes: ['Set of 2'],
    inStock: true,
    featured: true,
    createdAt: '2026-05-12',
    description:
      'A pair of softly sculpted ceramic pieces, made for everyday rituals and slow weekend mornings. Each set has its own natural character.',
    images: [
      photo('photo-1490312278390-ab64016e0aa9', 1100),
      photo('photo-1603199506016-b9a594b593c0', 1100),
    ],
  },
  {
    id: 'rose-gold-serving-tray',
    name: 'Rose Gold Serving Tray',
    category: 'Kitchenware',
    price: 28500,
    rating: 4.6,
    reviews: 10,
    colors: ['Rose gold'],
    sizes: ['One size'],
    inStock: true,
    featured: false,
    createdAt: '2026-04-22',
    description:
      'An elegant serving tray that brings a subtle glint to tea time, hosting and all the in-between moments at home.',
    images: [
      photo('photo-1603199506016-b9a594b593c0', 1100),
      photo('photo-1490312278390-ab64016e0aa9', 1100),
    ],
  },
  {
    id: 'sunday-brunch-plates',
    name: 'Sunday Brunch Plates',
    category: 'Kitchenware',
    price: 33500,
    tag: 'New',
    rating: 4.7,
    reviews: 6,
    colors: ['Cream', 'Sage'],
    sizes: ['Set of 2'],
    inStock: true,
    featured: false,
    createdAt: '2026-06-10',
    description:
      'A lovely pair of everyday plates with a softly finished edge. Made to make even a quick breakfast feel like a moment.',
    images: [
      photo('photo-1490312278390-ab64016e0aa9', 1100),
      photo('photo-1603199506016-b9a594b593c0', 1100),
    ],
  },
]

export function replaceProducts(records) {
  products = records.map((record) => ({
    ...record,
    oldPrice: record.old_price ?? record.oldPrice ?? undefined,
    stockQuantity: Number(record.stock_quantity ?? record.stockQuantity ?? 0),
    inStock: Number(record.stock_quantity ?? record.stockQuantity ?? 0) > 0,
    createdAt: record.created_at ?? record.createdAt ?? new Date().toISOString(),
    images: Array.isArray(record.images) ? record.images : [],
    colors: Array.isArray(record.colors) ? record.colors : [],
    sizes: Array.isArray(record.sizes) ? record.sizes : [],
    rating: Number(record.rating ?? 0),
    reviews: Number(record.reviews ?? 0),
    price: Number(record.price ?? 0),
  }))
}

export const getProduct = (id) => products.find((product) => product.id === id)
