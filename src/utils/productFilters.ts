import type { Product, ProductFilters, SortOption } from '../types/product';

export const filterProducts = (products: Product[], filters: ProductFilters): Product[] => {
  return products.filter((product) => {
    // Category match — case-insensitive partial match so 'gaming' matches 'Gaming Laptops'
    if (filters.categories.length > 0) {
      const productCat = product.category.toLowerCase();
      const matched = filters.categories.some(cat =>
        productCat.includes(cat.toLowerCase()) || cat.toLowerCase().includes(productCat)
      );
      if (!matched) return false;
    }

    // Brand match — case-insensitive exact match
    if (filters.brands.length > 0) {
      const matched = filters.brands.some(b => b.toLowerCase() === product.brand.toLowerCase());
      if (!matched) return false;
    }

    // Processor match
    if (filters.processors.length > 0 && product.processor && !filters.processors.some(p => product.processor!.toLowerCase().includes(p.toLowerCase()))) {
      return false;
    }

    // RAM match
    if (filters.ram.length > 0 && product.ram && !filters.ram.includes(product.ram)) {
      return false;
    }

    // Storage match
    if (filters.storage.length > 0 && product.storage && !filters.storage.includes(product.storage)) {
      return false;
    }

    // GPU match
    if (filters.gpu.length > 0 && product.gpu && !filters.gpu.some(g => product.gpu!.toLowerCase().includes(g.toLowerCase()))) {
      return false;
    }

    // Display match
    if (filters.displaySizes.length > 0 && product.displaySize && !filters.displaySizes.includes(product.displaySize)) {
      return false;
    }

    // Refresh rate match
    if (filters.refreshRates.length > 0 && product.refreshRate && !filters.refreshRates.includes(product.refreshRate)) {
      return false;
    }

    // Rating match (minimum rating)
    if (filters.ratings.length > 0) {
      const minRating = Math.min(...filters.ratings);
      if (product.rating < minRating) return false;
    }

    // Price match
    if (filters.minPrice !== undefined && product.price < filters.minPrice) return false;
    if (filters.maxPrice !== undefined && product.price > filters.maxPrice) return false;

    // Stock match
    if (filters.inStock !== undefined && product.inStock !== filters.inStock) return false;

    return true;
  });
};


export const sortProducts = (products: Product[], sortType: SortOption): Product[] => {
  const sorted = [...products];
  switch (sortType) {
    case 'price-low':
      return sorted.sort((a, b) => a.price - b.price);
    case 'price-high':
      return sorted.sort((a, b) => b.price - a.price);
    case 'newest':
      // mock newest sorting
      return sorted.reverse();
    case 'best-selling':
      return sorted.sort((a, b) => (a.isBestSeller === b.isBestSeller ? 0 : a.isBestSeller ? -1 : 1));
    case 'highest-rated':
      return sorted.sort((a, b) => b.rating - a.rating);
    case 'discount-high':
      return sorted.sort((a, b) => b.discount - a.discount);
    case 'recommended':
    default:
      // Leave as is or sort by rating + reviews combo
      return sorted.sort((a, b) => b.rating * Math.log(b.reviews) - a.rating * Math.log(a.reviews));
  }
};

export const searchProducts = (products: Product[], query: string): Product[] => {
  if (!query) return products;
  
  const lowerQuery = query.toLowerCase();
  return products.filter(
    (product) =>
      product.name.toLowerCase().includes(lowerQuery) ||
      product.brand.toLowerCase().includes(lowerQuery) ||
      product.category.toLowerCase().includes(lowerQuery) ||
      (product.processor && product.processor.toLowerCase().includes(lowerQuery)) ||
      (product.gpu && product.gpu.toLowerCase().includes(lowerQuery))
  );
};

export const paginateProducts = (products: Product[], page: number, limit: number = 12): Product[] => {
  const startIndex = (page - 1) * limit;
  return products.slice(startIndex, startIndex + limit);
};
