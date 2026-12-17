import { useQuery } from "@tanstack/react-query";
import {
  categoryService,
  type MegaMenuCategory,
} from "../../../services/categoryService";
import { SHIPPING_THRESHOLD } from "../../../utils/pricing";
import type { Category } from "../../../types/category";

export interface AnnouncementConfig {
  leftMessage: string;
  rightItems: Array<{
    id: string;
    label: string;
    icon: "returns" | "secure";
  }>;
  enabled?: boolean;
}

export interface HeaderNavItem {
  name: string;
  slug?: string;
  path: string;
  badge?: string;
}

export const DEFAULT_ANNOUNCEMENT_CONFIG: AnnouncementConfig = {
  leftMessage: `Free Shipping on Orders Above ₹${SHIPPING_THRESHOLD}`,
  rightItems: [
    { id: "easy-returns", label: "Easy Returns", icon: "returns" },
    { id: "secure-payments", label: "Secure Payments", icon: "secure" },
  ],
  enabled: true,
};

export const PRIMARY_CATEGORY_LINKS: HeaderNavItem[] = [
  { name: "Laptops", slug: "laptops", path: "/category/laptops" },
  { name: "Monitors", slug: "monitors", path: "/category/monitors" },
  { name: "Keyboards", slug: "keyboards", path: "/category/keyboards" },
  { name: "Mice", slug: "mice", path: "/category/mice" },
  { name: "Headsets", slug: "headsets", path: "/category/headsets" },
];

export const STATIC_NAV_LINKS: HeaderNavItem[] = [
  { name: "Deals", path: "/deals", badge: "Hot" },
  { name: "Brands", path: "/brands" },
];

export const FALLBACK_CATEGORIES: Array<Category & { children?: Category[] }> = [
  {
    id: "cat-laptops",
    name: "Laptops",
    slug: "laptops",
    status: "ACTIVE",
    productCount: 124,
    createdAt: "",
    children: [
      { id: "cat-gaming-laptops", name: "Gaming Laptops", slug: "gaming-laptops", status: "ACTIVE", productCount: 48, createdAt: "" },
      { id: "cat-business-laptops", name: "Business Laptops", slug: "business-laptops", status: "ACTIVE", productCount: 52, createdAt: "" },
    ],
  },
  { id: "cat-monitors", name: "Monitors", slug: "monitors", status: "ACTIVE", productCount: 45, createdAt: "" },
  { id: "cat-keyboards", name: "Keyboards", slug: "keyboards", status: "ACTIVE", productCount: 112, createdAt: "" },
  { id: "cat-mice", name: "Mice", slug: "mice", status: "ACTIVE", productCount: 98, createdAt: "" },
  { id: "cat-headsets", name: "Headsets", slug: "headsets", status: "ACTIVE", productCount: 67, createdAt: "" },
  { id: "cat-storage", name: "Storage", slug: "storage", status: "ACTIVE", productCount: 54, createdAt: "" },
  { id: "cat-accessories", name: "Accessories", slug: "accessories", status: "ACTIVE", productCount: 83, createdAt: "" },
];

export type HeaderCategory = Category & {
  imageUrl?: string;
  children?: HeaderCategory[];
};

export function useHeaderCategories() {
  const { data } = useQuery<HeaderCategory[]>({
    queryKey: ["header-categories"],
    queryFn: async () => {
      try {
        const categories = await categoryService.getCategories();
        return Array.isArray(categories) && categories.length > 0
          ? (categories as HeaderCategory[])
          : FALLBACK_CATEGORIES;
      } catch {
        return FALLBACK_CATEGORIES;
      }
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  return data && data.length > 0 ? data : FALLBACK_CATEGORIES;
}

export function useMegaMenuData() {
  return useQuery<MegaMenuCategory[]>({
    queryKey: ["mega-menu-data"],
    queryFn: async () => {
      const res = await categoryService.getMegaMenu();
      return Array.isArray(res?.categories) ? res.categories : [];
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    retry: 1,
  });
}
