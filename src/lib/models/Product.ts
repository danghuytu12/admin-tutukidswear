import mongoose, { Schema, model, models } from "mongoose";

/** Một biến thể = tổ hợp size + màu + số lượng tồn riêng. */
const VariantSchema = new Schema(
  {
    size: { type: String, required: true, trim: true },
    color: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 0, default: 0 },
  },
  { _id: false }
);

const ProductSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    sku: { type: String, required: true, unique: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    // Giá bán trên Facebook (tùy chọn).
    fbPrice: { type: Number, default: 0, min: 0 },
    description: { type: String, default: "" },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    // Mảng ảnh lưu dưới dạng data URL (base64).
    images: { type: [String], default: [] },
    variants: { type: [VariantSchema], default: [] },
  },
  { timestamps: true }
);

export interface VariantDTO {
  size: string;
  color: string;
  quantity: number;
}

/** Kiểu dữ liệu đã serialize để gửi xuống client (plain object). */
export interface ProductDTO {
  _id: string;
  name: string;
  sku: string;
  price: number;
  fbPrice: number;
  description: string;
  status: "active" | "inactive";
  images: string[];
  variants: VariantDTO[];
  /** Tổng tồn kho = Σ quantity các biến thể (tính khi serialize). */
  totalStock: number;
  createdAt: string;
  updatedAt: string;
}

const Product = models.Product || model("Product", ProductSchema);

export default Product;
