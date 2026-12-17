export interface ProductImageLike {
  url?: string | null;
  isPrimary?: boolean;
  sortOrder?: number;
}

export interface ProductLikeForImage {
  name?: string;
  slug?: string;
  image?: string | null;
  images?: Array<string | ProductImageLike> | null;
  category?: string | { name?: string; slug?: string } | null;
  brand?: string | { name?: string; slug?: string; logo?: string | null } | null;
}

const KNOWN_BRAND_LOGOS: Record<string, string> = {
  apple: "/images/brands/apple.svg",
  dell: "/images/brands/dell.svg",
  asus: "/images/brands/asus.svg",
  lenovo: "/images/brands/lenovo.svg",
  hp: "/images/brands/hp.svg",
  acer: "/images/brands/acer.svg",
  msi: "/images/brands/msi.svg",
  samsung: "/images/brands/samsung.svg",
  sony: "/images/brands/sony.svg",
  lg: "/images/brands/lg.svg",
  logitech: "/images/brands/logitech.svg",
  kingston: "/images/brands/kingston.svg",
  wd: "/images/brands/wd.svg",
};

export function isValidProductImageUrl(
  url: unknown,
  productName?: string
): url is string {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed) return false;

  // Never allow product name or plain text as an image URL
  if (productName && trimmed.toLowerCase() === productName.trim().toLowerCase()) {
    return false;
  }

  const lower = trimmed.toLowerCase();
  if (
    lower.includes("placehold.co") ||
    lower.includes("via.placeholder") ||
    lower.includes("product-fallback") ||
    lower.includes("category-fallback")
  ) {
    return false;
  }

  const isAbsoluteUrl = lower.startsWith("http://") || lower.startsWith("https://");
  const isRelativeAsset = trimmed.startsWith("/");
  return isAbsoluteUrl || isRelativeAsset;
}

export function getProductFallbackImage(product: ProductLikeForImage): string {
  const catName =
    typeof product.category === "string"
      ? product.category
      : `${product.category?.slug || ""} ${product.category?.name || ""}`;
  const key = `${product.slug || ""} ${product.name || ""} ${catName}`.toLowerCase();

  if (key.includes("macbook") || key.includes("apple")) {
    return "/images/products/macbook_pro_m3.jpg";
  }
  if (key.includes("xps") || key.includes("dell")) {
    return "/images/products/dell_xps_15.jpg";
  }
  if (key.includes("rog") || key.includes("strix") || key.includes("asus") || key.includes("gaming laptop")) {
    return "/images/products/asus_rog_strix.jpg";
  }
  if (key.includes("monitor") || key.includes("display")) {
    return "/images/categories/monitors.jpg";
  }
  if (key.includes("keyboard")) {
    return "/images/categories/keyboards.jpg";
  }
  if (key.includes("mouse") || key.includes("mice")) {
    return "/images/categories/mice.jpg";
  }
  if (key.includes("headset") || key.includes("headphone")) {
    return "/images/categories/headsets.jpg";
  }
  if (key.includes("router") || key.includes("wifi") || key.includes("network")) {
    return "/images/categories/networking.jpg";
  }
  if (key.includes("backpack") || key.includes("bag")) {
    return "/images/categories/laptop-bags.jpg";
  }
  if (key.includes("storage") || key.includes("ssd")) {
    return "/images/categories/storage.jpg";
  }
  if (key.includes("laptop")) {
    return "/images/categories/laptops.jpg";
  }

  return "/images/categories/accessories.jpg";
}

export function getValidProductImages(product: ProductLikeForImage): string[] {
  const candidates: string[] = [];

  if (Array.isArray(product.images) && product.images.length > 0) {
    const normalized = product.images
      .map((img, idx) =>
        typeof img === "string"
          ? { url: img, isPrimary: idx === 0, sortOrder: idx }
          : {
              url: img?.url || "",
              isPrimary: Boolean(img?.isPrimary),
              sortOrder: img?.sortOrder ?? idx,
            }
      )
      .sort((a, b) => {
        if (a.isPrimary !== b.isPrimary) return a.isPrimary ? -1 : 1;
        return a.sortOrder - b.sortOrder;
      });

    for (const item of normalized) {
      if (isValidProductImageUrl(item.url, product.name) && !candidates.includes(item.url)) {
        candidates.push(item.url);
      }
    }
  }

  if (isValidProductImageUrl(product.image, product.name) && !candidates.includes(product.image)) {
    candidates.push(product.image);
  }

  return candidates;
}

export function resolveProductPrimaryImage(product: ProductLikeForImage): string {
  const valid = getValidProductImages(product);
  if (valid.length > 0) return valid[0];
  return getProductFallbackImage(product);
}

export function getBrandName(product: ProductLikeForImage): string {
  if (!product.brand) return "";
  if (typeof product.brand === "string") return product.brand;
  return product.brand.name || "";
}

export function getBrandLogo(product: ProductLikeForImage): string | null {
  if (!product.brand) return null;
  if (typeof product.brand === "object" && product.brand.logo) {
    if (isValidProductImageUrl(product.brand.logo)) return product.brand.logo;
  }
  const name = getBrandName(product).trim().toLowerCase();
  return KNOWN_BRAND_LOGOS[name] || null;
}
