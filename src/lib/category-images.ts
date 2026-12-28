const IMG = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=640&q=72`;

export const CATEGORY_IMAGES: Record<string, string> = {
  electronics: IMG("photo-1498049794561-7780e7231661"),
  fashion: IMG("photo-1445205170230-053b83016050"),
  food: IMG("photo-1504674900247-0877df9cc836"),
  home: IMG("photo-1586023492125-27b2c045efd7"),
  beauty: IMG("photo-1596462502278-27bfdc403348"),
  sports: IMG("photo-1461896836934-ffe607ba8211"),
  kids: IMG("photo-1596461404969-9ae70f2830c1"),
  books: IMG("photo-1512820790803-83ca734da794"),
  health: IMG("photo-1576091160399-112ba8d25d1d"),
  education: IMG("photo-1522202176988-66273c2fd55f"),
  freelancers: IMG("photo-1504148455328-c376907d081c"),
  trade: IMG("photo-1486406146926-c627a92ad1ab"),
  restaurants: IMG("photo-1517248135467-4c7edcad34c4"),
  tourism: IMG("photo-1488646953014-85cb44e25828"),
  services: IMG("photo-1581578731548-c64695cc6952"),
  // الأقسام الإضافية — صورة فريدة موضوعية لكل قسم
  "perfumes-incense": IMG("photo-1541643600914-78b084683601"),
  "watches-jewelry": IMG("photo-1523170335258-f5ed11844a49"),
  "shoes-bags": IMG("photo-1548036328-c9fa89d128fa"),
  "phones-telecom": IMG("photo-1511707171634-5f897ff02aa9"),
  "computers-tech": IMG("photo-1496181133206-80ce9b88a853"),
  "video-games": IMG("photo-1550745165-9bc0b252726f"),
  "cameras-photo": IMG("photo-1516035069371-29a1b244cc32"),
  "home-appliances": IMG("photo-1556911220-bff31c812dba"),
  "furniture-decor": IMG("photo-1555041469-a586c61ea9bc"),
  "coffee-tea": IMG("photo-1447933601403-0c6688de566e"),
  "honey-dates": IMG("photo-1587049352846-4a222e784d38"),
  "gifts-occasions": IMG("photo-1549465220-1a8b9238cd48"),
  pets: IMG("photo-1548199973-03cce0bbc87b"),
  "plants-gardens": IMG("photo-1416879595882-3373a0480b5b"),
  "car-accessories": IMG("photo-1492144534655-ae79c964c9d7"),
  "bikes-trips": IMG("photo-1485965120184-e220f721d03e"),
  "glasses-accessories": IMG("photo-1511499767150-a48a237f0083"),
  supplements: IMG("photo-1584308666744-24d5c474f2ae"),
  "medical-supplies": IMG("photo-1576091160550-2173dba999ef"),
  "school-supplies": IMG("photo-1503676260728-1c00da094a0b"),
  smartwatches: IMG("photo-1523275335684-37898b6baf30"),
  "kitchen-tools": IMG("photo-1556910103-1c02745aae4d"),
  textiles: IMG("photo-1528459801416-a9e53bbf4e17"),
  "hunting-camping": IMG("photo-1506905925346-21bda4d32df4"),
  "audio-music": IMG("photo-1583394838336-acd977736f90"),
  antiques: IMG("photo-1519643381401-22c77e60520e"),
};

export const FALLBACK_CATEGORY_IMAGE = IMG("photo-1472851294608-062f824d29cc");

export const categoryImage = (slug?: string | null) =>
  (slug && CATEGORY_IMAGES[slug]) || FALLBACK_CATEGORY_IMAGE;
