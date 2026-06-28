import type { ProductDTO, VariantDTO } from "@/lib/models/Product";

/** Chuyển một mongoose document (lean) thành plain object an toàn cho client. */
export function serializeProduct(doc: Record<string, unknown>): ProductDTO {
  const variants: VariantDTO[] = Array.isArray(doc.variants)
    ? (doc.variants as Record<string, unknown>[]).map((v) => ({
        size: (v.size as string) ?? "",
        color: (v.color as string) ?? "",
        quantity: (v.quantity as number) ?? 0,
      }))
    : [];

  const totalStock = variants.reduce((sum, v) => sum + v.quantity, 0);

  return {
    _id: String(doc._id),
    name: (doc.name as string) ?? "",
    sku: (doc.sku as string) ?? "",
    price: (doc.price as number) ?? 0,
    fbPrice: (doc.fbPrice as number) ?? 0,
    description: (doc.description as string) ?? "",
    status: (doc.status as "active" | "inactive") ?? "active",
    images: Array.isArray(doc.images) ? (doc.images as string[]) : [],
    variants,
    totalStock,
    createdAt: doc.createdAt
      ? new Date(doc.createdAt as string).toISOString()
      : "",
    updatedAt: doc.updatedAt
      ? new Date(doc.updatedAt as string).toISOString()
      : "",
  };
}
