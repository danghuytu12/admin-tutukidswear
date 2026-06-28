/** Giới hạn tổng kích thước ảnh để tránh vượt giới hạn 16MB của document MongoDB. */
const MAX_TOTAL_IMAGES_BYTES = 8 * 1024 * 1024; // ~8MB base64

export interface ValidatedVariant {
  size: string;
  color: string;
  quantity: number;
}

/** Kết quả validate dữ liệu sản phẩm gửi từ client. */
export interface ValidatedProduct {
  name: string;
  sku: string;
  price: number;
  fbPrice: number;
  description: string;
  status: "active" | "inactive";
  images: string[];
  variants: ValidatedVariant[];
}

export type ValidationResult =
  | { ok: true; data: ValidatedProduct }
  | { ok: false; error: string };

function toNumber(value: unknown): number | null {
  const n = typeof value === "string" ? Number(value) : (value as number);
  return Number.isFinite(n) ? n : null;
}

/** Validate payload cho create/update. Trả về dữ liệu đã chuẩn hoá hoặc lỗi. */
export function validateProduct(body: Record<string, unknown>): ValidationResult {
  const name = String(body.name ?? "").trim();
  const sku = String(body.sku ?? "").trim();

  if (!name) return { ok: false, error: "Tên sản phẩm là bắt buộc." };
  if (!sku) return { ok: false, error: "SKU là bắt buộc." };

  const price = toNumber(body.price);
  if (price === null || price < 0)
    return { ok: false, error: "Giá phải là số không âm." };

  const fbPrice = toNumber(body.fbPrice ?? 0);
  if (fbPrice === null || fbPrice < 0)
    return { ok: false, error: "Giá Facebook phải là số không âm." };

  const status = body.status === "inactive" ? "inactive" : "active";

  // Ảnh: chấp nhận mảng data URL, lọc bỏ rỗng.
  const rawImages = Array.isArray(body.images) ? body.images : [];
  const images = rawImages
    .map((img) => String(img))
    .filter((img) => img.startsWith("data:image/"));

  const totalBytes = images.reduce((sum, img) => sum + img.length, 0);
  if (totalBytes > MAX_TOTAL_IMAGES_BYTES) {
    return {
      ok: false,
      error: "Tổng dung lượng ảnh quá lớn (tối đa ~8MB). Hãy giảm số/kích thước ảnh.",
    };
  }

  // Biến thể: mỗi dòng cần size, color, quantity hợp lệ.
  const rawVariants = Array.isArray(body.variants) ? body.variants : [];
  const variants: ValidatedVariant[] = [];
  for (const raw of rawVariants) {
    const v = raw as Record<string, unknown>;
    const size = String(v.size ?? "").trim();
    const color = String(v.color ?? "").trim();
    const quantity = toNumber(v.quantity ?? 0);

    // Bỏ qua dòng hoàn toàn trống.
    if (!size && !color && (quantity === 0 || quantity === null)) continue;

    if (!size) return { ok: false, error: "Mỗi biến thể phải có size." };
    if (!color) return { ok: false, error: "Mỗi biến thể phải có màu." };
    if (quantity === null || quantity < 0)
      return { ok: false, error: "Số lượng biến thể phải là số không âm." };

    variants.push({ size, color, quantity });
  }

  return {
    ok: true,
    data: {
      name,
      sku,
      price,
      fbPrice,
      status,
      description: String(body.description ?? "").trim(),
      images,
      variants,
    },
  };
}
