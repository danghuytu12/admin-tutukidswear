import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Product from "@/lib/models/Product";
import { serializeProduct } from "@/lib/serialize";

type Context = { params: Promise<{ id: string }> };

/** Cập nhật nhanh danh sách biến thể (dùng ở trang Hàng tồn). */
export async function PATCH(req: Request, { params }: Context) {
  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "ID không hợp lệ." }, { status: 400 });
  }

  try {
    const body = await req.json();
    const rawVariants = Array.isArray(body.variants) ? body.variants : null;
    if (!rawVariants) {
      return NextResponse.json(
        { error: "Thiếu danh sách biến thể." },
        { status: 400 }
      );
    }

    const variants = [];
    for (const raw of rawVariants) {
      const v = raw as Record<string, unknown>;
      const size = String(v.size ?? "").trim();
      const color = String(v.color ?? "").trim();
      const quantity = Number(v.quantity);
      if (!size || !color) {
        return NextResponse.json(
          { error: "Mỗi biến thể phải có size và màu." },
          { status: 400 }
        );
      }
      if (!Number.isFinite(quantity) || quantity < 0) {
        return NextResponse.json(
          { error: "Số lượng phải là số không âm." },
          { status: 400 }
        );
      }
      variants.push({ size, color, quantity });
    }

    await connectDB();
    const updated = await Product.findByIdAndUpdate(
      id,
      { variants },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return NextResponse.json(
        { error: "Không tìm thấy sản phẩm." },
        { status: 404 }
      );
    }
    return NextResponse.json(
      serializeProduct(updated as Record<string, unknown>)
    );
  } catch {
    return NextResponse.json(
      { error: "Không cập nhật được tồn kho." },
      { status: 500 }
    );
  }
}
