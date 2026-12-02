import manifest from "@/data/product-motion-published.json";

export type YnotOriginal = {
 id: string;
 productId: string;
 title: string;
 subtitle: string;
 category: string;
 kind: "flow" | "photo";
};

const items: unknown[] = manifest;
export const ynotOriginals = items.filter((value): value is YnotOriginal => {
 if (!value || typeof value !== "object") return false;
 const clip = value as Partial<YnotOriginal>;
 return typeof clip.id === "string" && /^[a-z0-9][a-z0-9-]{0,63}$/.test(clip.id) &&
  typeof clip.productId === "string" && /^gid:\/\/shopify\/p\/[a-zA-Z0-9]{1,60}$/.test(clip.productId) &&
  typeof clip.title === "string" && typeof clip.subtitle === "string" && typeof clip.category === "string" &&
  (clip.kind === "flow" || clip.kind === "photo");
});
export const originalMp4 = (id: string) => `/product-motion/${id}.mp4`;
export const originalPoster = (id: string) => `/product-motion/${id}.jpg`;
