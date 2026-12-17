import type { Product, ProductVariant, ProductSpecificationGroup } from '../types/product';

const generateSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

const laptopImages = [
  'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1585247226801-bc613c441316?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&q=80&w=800'
];

const generateMockProducts = (): Product[] => {
  const products: Product[] = [];
  
  const rams = ['8GB', '16GB', '32GB', '64GB'];
  const storages = ['256GB', '512GB', '1TB', '2TB'];
  const gpus = ['Integrated', 'RTX 3050', 'RTX 4060', 'RTX 4070', 'RTX 4080'];
  const processors = ['Intel Core i3', 'Intel Core i5', 'Intel Core i7', 'Intel Core i9', 'AMD Ryzen 5', 'AMD Ryzen 7', 'AMD Ryzen 9', 'Apple M2', 'Apple M3', 'Apple M4'];
  const displaySizes = ['13"', '14"', '15.6"', '16"', '17.3"'];
  const refreshRates = ['60Hz', '120Hz', '144Hz', '165Hz', '240Hz'];
  
  let idCounter = 1;
  
  // 1. Gaming Laptops (20 items)
  for (let i = 0; i < 20; i++) {
    const brand = ['ASUS', 'MSI', 'Lenovo', 'Acer', 'Dell'][i % 5];
    const ram = rams[Math.floor(Math.random() * 3) + 1]; // 16, 32, 64
    const storage = storages[Math.floor(Math.random() * 3) + 1]; // 512, 1, 2
    const gpu = gpus[Math.floor(Math.random() * 4) + 1]; // 3050 to 4080
    const cpu = processors[Math.floor(Math.random() * 4) + 2]; // i7, i9, Ryzen 7, Ryzen 9
    const price = Math.floor(Math.random() * 150000) + 70000;
    const name = `${brand} Gaming ${['Pro', 'Ultra', 'Strix', 'Legion', 'Predator'][i % 5]} ${i+1}`;
    
    // Generate variants
    const variants: ProductVariant[] = [
      {
        id: `v1-${idCounter}`,
        sku: `SKU-${brand.toUpperCase()}-00${idCounter}-V1`,
        price: price,
        mrp: price + 15000,
        stock: Math.floor(Math.random() * 50),
        attributes: { RAM: ram, Storage: storage },
        images: [laptopImages[i % laptopImages.length], laptopImages[(i+1) % laptopImages.length]]
      },
      {
        id: `v2-${idCounter}`,
        sku: `SKU-${brand.toUpperCase()}-00${idCounter}-V2`,
        price: price + 10000,
        mrp: price + 25000,
        stock: Math.floor(Math.random() * 20),
        attributes: { RAM: '32GB', Storage: '1TB' },
        images: [laptopImages[i % laptopImages.length], laptopImages[(i+1) % laptopImages.length]]
      }
    ];

    const specs: ProductSpecificationGroup[] = [
      {
        title: 'General',
        specifications: [
          { label: 'Brand', value: brand },
          { label: 'Model', value: name },
          { label: 'Color', value: 'Eclipse Gray' }
        ]
      },
      {
        title: 'Performance',
        specifications: [
          { label: 'Processor', value: cpu },
          { label: 'RAM', value: ram + ' DDR5' },
          { label: 'Graphics', value: gpu }
        ]
      },
      {
        title: 'Storage',
        specifications: [
          { label: 'Capacity', value: storage },
          { label: 'Type', value: 'NVMe SSD' }
        ]
      },
      {
        title: 'Display',
        specifications: [
          { label: 'Size', value: displaySizes[Math.floor(Math.random() * 3) + 2] },
          { label: 'Refresh Rate', value: refreshRates[Math.floor(Math.random() * 3) + 2] }
        ]
      }
    ];

    products.push({
      id: `p${idCounter}`,
      name: name,
      slug: generateSlug(name),
      brand: brand,
      image: laptopImages[i % laptopImages.length],
      images: [laptopImages[i % laptopImages.length], laptopImages[(i+1) % laptopImages.length], laptopImages[(i+2) % laptopImages.length], laptopImages[(i+3) % laptopImages.length]],
      rating: +(Math.random() * 1.5 + 3.5).toFixed(1), // 3.5 to 5.0
      reviews: Math.floor(Math.random() * 500) + 10,
      reviewCount: Math.floor(Math.random() * 500) + 10,
      price: price,
      mrp: price + 15000,
      discount: Math.floor(((15000) / (price + 15000)) * 100),
      isTrending: Math.random() > 0.7,
      isBestSeller: Math.random() > 0.8,
      category: 'Gaming Laptops',
      description: `Experience ultimate gaming performance with the ${name}. Powered by ${cpu} and ${gpu}, this machine handles the most demanding games with ease. Features advanced cooling and stunning visuals.`,
      shortDescription: `Powerful gaming laptop with ${cpu} and ${gpu}.`,
      highlights: [
        `${cpu} Processor`,
        `${ram} DDR5 RAM`,
        `${storage} NVMe SSD`,
        `NVIDIA ${gpu}`,
        `Windows 11 Home`
      ],
      offers: [
        { id: '1', type: 'bank', title: '10% Instant Discount', description: 'On HDFC Bank Credit Cards, up to ₹1,500.' },
        { id: '2', type: 'special', title: 'Free Gaming Mouse', description: 'Get a free gaming mouse on prepaid orders.' }
      ],
      questions: [
        { id: 'q1', user: 'Rahul K.', text: 'Does it support extra storage?', date: '10 Oct, 2023', answers: [{ id: 'a1', user: 'Tech Planet Support', text: 'Yes, it has an empty M.2 NVMe slot for expansion.', date: '11 Oct, 2023', upvotes: 12 }] }
      ],
      relatedProducts: [
        { id: 'p35', name: 'Razer Pro Wireless Mouse 1', price: 5000, image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&q=80&w=800' },
        { id: 'p36', name: 'Logitech Pro Wireless Mouse 2', price: 4500, image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&q=80&w=800' }
      ],
      specifications: specs,
      variants: variants,
      stock: Math.floor(Math.random() * 100),
      sku: `SKU-${brand.toUpperCase()}-00${idCounter}`,
      processor: cpu,
      ram: ram,
      storage: storage,
      gpu: gpu,
      displaySize: specs[3].specifications[0].value,
      refreshRate: specs[3].specifications[1].value,
      inStock: Math.random() > 0.1,
      badges: i % 3 === 0 ? [{ type: 'best-seller', label: 'Best Seller' }] : []
    });
    idCounter++;
  }

  // Generate similar detailed data for Business Laptops, MacBooks, Accessories... (to keep it short I'll do basic ones for others but still valid structure)
  // 2. Business Laptops (15 items)
  for (let i = 0; i < 15; i++) {
    const brand = ['HP', 'Dell', 'Lenovo', 'ASUS'][i % 4];
    const price = Math.floor(Math.random() * 60000) + 40000;
    const name = `${brand} Business ${['Elite', 'ThinkPad', 'Latitude', 'ExpertBook'][i % 4]} G${i+1}`;
    const cpu = processors[Math.floor(Math.random() * 3)];
    
    products.push({
      id: `p${idCounter}`,
      name: name,
      slug: generateSlug(name),
      brand: brand,
      image: laptopImages[i % laptopImages.length],
      images: [laptopImages[i % laptopImages.length], laptopImages[(i+1) % laptopImages.length]],
      rating: +(Math.random() * 1.5 + 3.5).toFixed(1),
      reviews: Math.floor(Math.random() * 300) + 10,
      reviewCount: Math.floor(Math.random() * 300) + 10,
      price: price,
      mrp: price + 8000,
      discount: Math.floor(((8000) / (price + 8000)) * 100),
      isTrending: Math.random() > 0.7,
      isBestSeller: Math.random() > 0.8,
      category: 'Business Laptops',
      description: `Professional business laptop designed for productivity. The ${name} offers robust security features and all-day battery life.`,
      shortDescription: `Reliable business laptop with ${cpu}.`,
      highlights: [`${cpu} Processor`, `Enterprise Security`, `All-day Battery`],
      offers: [
        { id: '1', type: 'bank', title: '5% Cashback', description: 'On ICICI Bank Credit Cards.' },
      ],
      questions: [],
      relatedProducts: [],
      specifications: [],
      variants: [],
      stock: Math.floor(Math.random() * 100),
      sku: `SKU-${brand.toUpperCase()}-B00${idCounter}`,
      processor: cpu,
      ram: rams[Math.floor(Math.random() * 2)],
      storage: storages[Math.floor(Math.random() * 2)],
      gpu: 'Integrated',
      displaySize: displaySizes[Math.floor(Math.random() * 3)],
      refreshRate: '60Hz',
      inStock: Math.random() > 0.1,
    });
    idCounter++;
  }

  // 3. MacBooks (8 items)
  for (let i = 0; i < 8; i++) {
    const isPro = i % 2 === 0;
    const price = isPro ? Math.floor(Math.random() * 80000) + 150000 : Math.floor(Math.random() * 40000) + 90000;
    const name = `MacBook ${isPro ? 'Pro' : 'Air'} ${isPro ? '16"' : '13"'} (M${3 + (i%2)})`;
    
    products.push({
      id: `p${idCounter}`,
      name: name,
      slug: generateSlug(name),
      brand: 'Apple',
      image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=80&w=800',
      images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=80&w=800'],
      rating: +(Math.random() * 0.5 + 4.5).toFixed(1),
      reviews: Math.floor(Math.random() * 1000) + 100,
      reviewCount: Math.floor(Math.random() * 1000) + 100,
      price: price,
      mrp: price,
      discount: 0,
      isTrending: true,
      isBestSeller: i === 0,
      category: 'MacBooks',
      description: `The new ${name} delivers incredible performance and battery life.`,
      shortDescription: `Powerful ${isPro ? 'Pro' : 'Air'} with Apple Silicon.`,
      highlights: [`Apple M${3 + (i%2)}`, `Retina Display`, `macOS`],
      offers: [],
      questions: [
        { id: 'q2', user: 'Priya M.', text: 'Is the RAM upgradeable?', date: '21 Nov, 2023', answers: [{ id: 'a2', user: 'Tech Planet Support', text: 'No, memory is unified and not upgradeable after purchase.', date: '22 Nov, 2023', upvotes: 45 }] }
      ],
      relatedProducts: [],
      specifications: [],
      variants: [],
      stock: Math.floor(Math.random() * 50),
      sku: `SKU-APPLE-M00${idCounter}`,
      processor: `Apple M${3 + (i%2)}`,
      ram: rams[Math.floor(Math.random() * 3) + 1],
      storage: storages[Math.floor(Math.random() * 3) + 1],
      gpu: 'Integrated',
      displaySize: isPro ? '16"' : '13"',
      refreshRate: isPro ? '120Hz' : '60Hz',
      inStock: Math.random() > 0.1,
    });
    idCounter++;
  }

  // 4. Accessories (7 items)
  for (let i = 0; i < 7; i++) {
    const brand = ['Logitech', 'Razer', 'ASUS', 'Dell'][i % 4];
    const price = Math.floor(Math.random() * 10000) + 1000;
    const name = `${brand} Pro Wireless Mouse ${i+1}`;
    
    products.push({
      id: `p${idCounter}`,
      name: name,
      slug: generateSlug(name),
      brand: brand,
      image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&q=80&w=800',
      images: ['https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&q=80&w=800'],
      rating: +(Math.random() * 1.0 + 4.0).toFixed(1),
      reviews: Math.floor(Math.random() * 200) + 50,
      reviewCount: Math.floor(Math.random() * 200) + 50,
      price: price,
      mrp: price + 2000,
      discount: Math.floor(((2000) / (price + 2000)) * 100),
      isTrending: Math.random() > 0.5,
      isBestSeller: Math.random() > 0.5,
      category: 'Accessories',
      description: `High performance wireless mouse from ${brand}.`,
      shortDescription: `Wireless productivity mouse.`,
      highlights: [`Wireless`, `Ergonomic`],
      specifications: [],
      variants: [],
      stock: 100,
      sku: `SKU-ACC-00${idCounter}`,
      inStock: true,
    });
    idCounter++;
  }
  
  return products;
};

export const products = generateMockProducts();
