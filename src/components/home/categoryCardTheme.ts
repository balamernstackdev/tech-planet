export interface CategoryCardTheme {
  cardBg: string;
  titleColor: string;
  countColor: string;
  arrowClasses: string;
  isDark: boolean;
}

export const CATEGORY_CARD_THEMES: CategoryCardTheme[] = [
  // 0: Light Blue
  {
    cardBg:
      "bg-gradient-to-b from-[#E8F1FF] via-[#F1F6FF] to-[#F8FBFF] border-[#DCE9FF]",
    titleColor: "text-[#0B1E3B]",
    countColor: "text-slate-500",
    arrowClasses:
      "bg-white text-[#0B1E3B] shadow-sm group-hover:bg-[#1D4ED8] group-hover:text-white",
    isDark: false,
  },
  // 1: Light Purple
  {
    cardBg:
      "bg-gradient-to-b from-[#F2ECFF] via-[#F7F3FF] to-[#FCF9FF] border-[#E7DCFF]",
    titleColor: "text-[#0B1E3B]",
    countColor: "text-slate-500",
    arrowClasses:
      "bg-white text-[#0B1E3B] shadow-sm group-hover:bg-[#1D4ED8] group-hover:text-white",
    isDark: false,
  },
  // 2: Light Orange / Peach
  {
    cardBg:
      "bg-gradient-to-b from-[#FFF2E5] via-[#FFF7EF] to-[#FFFCF8] border-[#FDE4CA]",
    titleColor: "text-[#0B1E3B]",
    countColor: "text-slate-500",
    arrowClasses:
      "bg-white text-[#0B1E3B] shadow-sm group-hover:bg-[#1D4ED8] group-hover:text-white",
    isDark: false,
  },
  // 3: Light Green / Mint
  {
    cardBg:
      "bg-gradient-to-b from-[#E8FBF0] via-[#F1FDF6] to-[#F8FEFA] border-[#D0F4DF]",
    titleColor: "text-[#0B1E3B]",
    countColor: "text-slate-500",
    arrowClasses:
      "bg-white text-[#0B1E3B] shadow-sm group-hover:bg-[#1D4ED8] group-hover:text-white",
    isDark: false,
  },
  // 4: Light Cyan
  {
    cardBg:
      "bg-gradient-to-b from-[#E8F6FE] via-[#F1FAFF] to-[#F8FDFF] border-[#D1ECFC]",
    titleColor: "text-[#0B1E3B]",
    countColor: "text-slate-500",
    arrowClasses:
      "bg-white text-[#0B1E3B] shadow-sm group-hover:bg-[#1D4ED8] group-hover:text-white",
    isDark: false,
  },
  // 5: Light Pink
  {
    cardBg:
      "bg-gradient-to-b from-[#FDEFF6] via-[#FEF5FA] to-[#FFFBFD] border-[#FADCEB]",
    titleColor: "text-[#0B1E3B]",
    countColor: "text-slate-500",
    arrowClasses:
      "bg-white text-[#0B1E3B] shadow-sm group-hover:bg-[#1D4ED8] group-hover:text-white",
    isDark: false,
  },
  // 6: Light Indigo / Sky Pastel (consistent with all other cards)
  {
    cardBg:
      "bg-gradient-to-b from-[#EDF0FF] via-[#F4F6FF] to-[#FAFBFF] border-[#DDE3FF]",
    titleColor: "text-[#0B1E3B]",
    countColor: "text-slate-500",
    arrowClasses:
      "bg-white text-[#0B1E3B] shadow-sm group-hover:bg-[#1D4ED8] group-hover:text-white",
    isDark: false,
  },
];

export function getCategoryCardTheme(index: number): CategoryCardTheme {
  return CATEGORY_CARD_THEMES[index % CATEGORY_CARD_THEMES.length];
}

export function getCategoryFallbackImage(category: {
  slug?: string;
  name?: string;
}): string {
  const key = `${category.slug || ""} ${category.name || ""}`.toLowerCase();

  if (key.includes("headset") || key.includes("headphone") || key.includes("audio")) {
    return "/images/categories/headsets.jpg";
  }
  if (key.includes("monitor") || key.includes("display")) {
    return "/images/categories/monitors.jpg";
  }
  if (key.includes("keyboard")) {
    return "/images/categories/keyboards.jpg";
  }
  if (key.includes("mice") || key.includes("mouse")) {
    return "/images/categories/mice.jpg";
  }
  if (key.includes("router") || key.includes("wifi") || key.includes("wi-fi") || key.includes("network")) {
    return "/images/categories/networking.jpg";
  }
  if (key.includes("backpack") || key.includes("bag")) {
    return "/images/categories/laptop-bags.jpg";
  }
  if (key.includes("gaming") && key.includes("laptop")) {
    return "/images/categories/gaming-laptops.jpg";
  }
  if (key.includes("business") && key.includes("laptop")) {
    return "/images/categories/business-laptops.jpg";
  }
  if (key.includes("laptop") || key.includes("macbook")) {
    return "/images/categories/laptops.jpg";
  }
  if (key.includes("storage") || key.includes("ssd") || key.includes("drive")) {
    return "/images/categories/storage.jpg";
  }
  if (key.includes("accessor")) {
    return "/images/categories/accessories.jpg";
  }

  // Deterministic varied fallback if an unknown custom category has no image yet
  const pool = [
    "/images/categories/gaming-laptops.jpg",
    "/images/categories/monitors.jpg",
    "/images/categories/keyboards.jpg",
    "/images/categories/mice.jpg",
    "/images/categories/headsets.jpg",
    "/images/categories/networking.jpg",
    "/images/categories/laptop-bags.jpg",
  ];
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) % pool.length;
  }
  return pool[Math.abs(hash) % pool.length];
}

export function resolveCategoryImage(category: {
  imageUrl?: string | null;
  image?: string | null;
  slug?: string;
  name?: string;
}): string {
  const raw = (category.imageUrl || category.image || "").trim();
  const isGenericPlaceholder =
    !raw ||
    raw.includes("category-fallback") ||
    raw.includes("placeholder");

  if (!isGenericPlaceholder) {
    return raw;
  }

  return getCategoryFallbackImage(category);
}
