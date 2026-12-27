/* Farmaville — Care Counter: feedback comercial consistente e mensurável, sem interromper o fluxo de compra. */
import { createElement } from "react";
import { characterImage } from "@/components/Character";
import { toast } from "sonner";
import { trackEvent } from "@/lib/analytics";

export function notifyProductAdded(productName: string, source: "catalog" | "product" | "quick_view" = "catalog") {
  toast.success("Adicionado à sacola", { description: productName, icon: createElement("img", {src: characterImage("alegria"), alt: "", className: "character-toast-avatar"}) });
  trackEvent("toast_interaction", { type: "product_added", source });
}

export function notifyToastAction(eventName: string, data: Record<string, string | number | boolean> = {}) {
  trackEvent("toast_interaction", { type: eventName, ...data });
}
