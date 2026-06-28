import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Product, { type ProductDTO } from "@/lib/models/Product";
import { serializeProduct } from "@/lib/serialize";

/** Lấy toàn bộ sản phẩm (dùng trực tiếp trong Server Components). */
export async function getProducts(): Promise<ProductDTO[]> {
  await connectDB();
  const docs = await Product.find().sort({ createdAt: -1 }).lean();
  return docs.map((d) => serializeProduct(d as Record<string, unknown>));
}

/** Lấy một sản phẩm theo id, trả về null nếu không tồn tại / id sai. */
export async function getProductById(id: string): Promise<ProductDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  await connectDB();
  const doc = await Product.findById(id).lean();
  return doc ? serializeProduct(doc as Record<string, unknown>) : null;
}
