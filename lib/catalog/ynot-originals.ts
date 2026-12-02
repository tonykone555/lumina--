import manifest from "@/data/product-motion-published.json";

export type YnotOriginal = {
 id: string;
 productId: string;
 referenceImage: string;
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
  typeof clip.referenceImage === "string" && Boolean(imageIdentity(clip.referenceImage)) &&
  typeof clip.title === "string" && typeof clip.subtitle === "string" && typeof clip.category === "string" &&
  (clip.kind === "flow" || clip.kind === "photo");
});
export const originalMp4 = (id: string) => `/product-motion/${id}.mp4`;
export const originalPoster = (id: string) => `/product-motion/${id}.jpg`;

function imageIdentity(value: string) {
 try {
  const url = new URL(value);
  return url.origin === "https://cdn.shopify.com" ? url.pathname : "";
 } catch { return ""; }
}

export function findYnotOriginal(product: {id:string; image:string}) {
 const photo = imageIdentity(product.image);
 // Retailers can return a different variant for the same catalog ID.
 return photo ? ynotOriginals.find(clip=>clip.productId===product.id&&imageIdentity(clip.referenceImage)===photo) : undefined;
}
