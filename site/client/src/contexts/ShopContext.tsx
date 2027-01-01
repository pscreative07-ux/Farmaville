import {referenceSubtotalCents} from "@shared/commerce-selection";
import {selectedLines,quantityLimit} from "@/lib/enquiry";
/* Farmaville — Care Counter: estado comercial compartilhado, com ações claras e sem promessas operacionais não configuradas. */
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { catalog, type PharmacyProduct } from "@/data/catalog";
import { trackEvent } from "@/lib/analytics";
import { commerceConfig } from "@/lib/commerce-config";

export type Fulfillment = "delivery" | "pickup";
export type CartLine = { product: PharmacyProduct; quantity: number };

type ShopContextValue = {
  cartLines: CartLine[];
  cartCount: number;
  subtotal: number;
  coupon: string;
  couponStatus: "idle" | "format_invalid" | "ready";
  couponMessage: string;
  applyCoupon: (value: string) => void;
  favorites: string[];
  fulfillment: Fulfillment;
  addToCart: (code: string, quantity?: number) => void;
  updateQuantity: (code: string, quantity: number) => void;
  removeFromCart: (code: string) => void;
  toggleFavorite: (code: string) => void;
  setFulfillment: (value: Fulfillment) => void;
  clearCart: () => void;
  wishlist: string[];
  moveToWishlist: (code: string) => void;
  saveCart: () => boolean;
  savedCartAt: string | null;
  discountTotal: number;
  freeShippingThreshold: number | null;
  remainingForFreeShipping: number | null;
};

const ShopContext = createContext<ShopContextValue | null>(null);
const storageKey = "farmaville-shop-state";
const savedCartKey = "farmaville-saved-cart";

function readState() {
  if (typeof window === "undefined") return { favorites: [] as string[], cart: [] as { code: string; quantity: number }[], coupon: "", fulfillment: "delivery" as Fulfillment, savedCartAt: null as string | null };
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey) || "{}");
    return { favorites: Array.isArray(saved.favorites) ? saved.favorites : [], cart: Array.isArray(saved.cart) ? saved.cart : [], coupon: typeof saved.coupon === "string" ? saved.coupon : "", fulfillment: (saved.fulfillment === "pickup" ? "pickup" : "delivery") as Fulfillment, savedCartAt: typeof saved.savedCartAt === "string" ? saved.savedCartAt : null };
  } catch {
    return { favorites: [] as string[], cart: [] as { code: string; quantity: number }[], coupon: "", fulfillment: "delivery" as Fulfillment, savedCartAt: null as string | null };
  }
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const initial = readState();
  const [favorites, setFavorites] = useState<string[]>(()=>catalog.filter(p=>initial.favorites.includes(p.code)).map(p=>p.code));
  const [cartLines, setCartLines] = useState<CartLine[]>(() => selectedLines(initial.cart));
  const [fulfillment, setFulfillment] = useState<Fulfillment>(initial.fulfillment);
  const [coupon, setCoupon] = useState(initial.coupon);
  const [savedCartAt, setSavedCartAt] = useState<string | null>(() => initial.savedCartAt);
  const discountTotal = 0;
  const freeShippingThreshold = commerceConfig.freeShipping.threshold;

  useEffect(() => {
    try { window.localStorage.setItem(storageKey, JSON.stringify({ favorites, cart: cartLines.map(({ product, quantity }) => ({ code: product.code, quantity })), coupon, savedCartAt, fulfillment })); } catch { /* session works without persistence */ }
  }, [favorites, cartLines, coupon, savedCartAt, fulfillment]);

  const cartCount = useMemo(() => cartLines.reduce((total, line) => total + line.quantity, 0), [cartLines]);
  const subtotal = useMemo(() => referenceSubtotalCents(cartLines) / 100, [cartLines]);
  const remainingForFreeShipping = freeShippingThreshold === null ? null : Math.max(0, freeShippingThreshold - Math.max(0, subtotal - discountTotal));
  const couponStatus = !coupon ? "idle" : coupon.length < 4 ? "format_invalid" : "ready";
  const couponMessage = couponStatus === "idle" ? "Digite um código promocional." : couponStatus === "format_invalid" ? "Use pelo menos 4 caracteres." : "Cupom salvo para consulta com a equipe.";
  const applyCoupon = (value: string) => {
    const normalized = value.toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 24);
    setCoupon(normalized);
    trackEvent("coupon_input", { has_code: Boolean(normalized), valid_format: normalized.length >= 4 });
  };

  const addToCart = (code: string, quantity = 1) => {
    const product = catalog.find((item) => item.code === code);
    if (!product || !Number.isSafeInteger(quantity) || quantity<1) return;
    quantity=Math.min(quantity,quantityLimit);
    trackEvent("cart_add", { product_code: product.code, product_name: product.name, quantity });
    setCartLines((current) => {
      const existing = current.find((line) => line.product.code === code);
      if (existing) return current.map((line) => line.product.code === code ? { ...line, quantity: Math.min(quantityLimit,line.quantity + quantity) } : line);
      return [...current, { product, quantity }];
    });
  };

  const updateQuantity = (code: string, quantity: number) => {
    if (!Number.isSafeInteger(quantity)) return;
    quantity=Math.min(quantityLimit,quantity);
    if (quantity <= 0) {
      setCartLines((current) => current.filter((line) => line.product.code !== code));
      return;
    }
    setCartLines((current) => current.map((line) => line.product.code === code ? { ...line, quantity } : line));
  };

  const removeFromCart = (code: string) => {
    trackEvent("cart_remove", { product_code: code });
    setCartLines((current) => current.filter((line) => line.product.code !== code));
  };
  const toggleFavorite = (code: string) => setFavorites((current) => current.includes(code) ? current.filter((item) => item !== code) : [...current, code]);
  const wishlist = favorites;
  const moveToWishlist = (code: string) => {
    const product = catalog.find((item) => item.code === code);
    if (!product) return;
    setFavorites((current) => current.includes(code) ? current : [...current, code]);
    removeFromCart(code);
    trackEvent("cart_move_to_wishlist", { product_code: code, product_name: product.name });
  };
  const saveCart = () => {
    const timestamp = new Date().toISOString();
    try { window.localStorage.setItem(savedCartKey, JSON.stringify({ savedAt: timestamp, cart: cartLines.map(({ product, quantity }) => ({ code: product.code, quantity })) })); } catch { return false; }
    setSavedCartAt(timestamp);
    trackEvent("cart_save", { item_count: cartCount });
    return true;
  };

  return <ShopContext.Provider value={{ cartLines, cartCount, subtotal, coupon, couponStatus, couponMessage, applyCoupon, favorites, wishlist, fulfillment, savedCartAt, discountTotal, freeShippingThreshold, remainingForFreeShipping, addToCart, updateQuantity, removeFromCart, toggleFavorite, moveToWishlist, saveCart, setFulfillment, clearCart: () => { trackEvent("cart_clear", { item_count: cartCount }); setCartLines([]); } }}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) throw new Error("useShop precisa estar dentro de ShopProvider");
  return context;
}
