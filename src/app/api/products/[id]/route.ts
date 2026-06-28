import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Product from "@/lib/models/Product";
import { serializeProduct } from "@/lib/serialize";
import { validateProduct } from "@/lib/validateProduct";

type Context = { params: Promise<{ id: string }> };

function isValidId(id: string): boolean {
  return mongoose.Types.ObjectId.isValid(id);
}

export async function GET(_req: Request, { params }: Context) {
  const { id } = await params;
  if (!isValidId(id)) {
    return NextResponse.json({ error: "ID không hợp lệ." }, { status: 400 });
  }
  try {
    await connectDB();
    const doc = await Product.findById(id).lean();
    if (!doc) {
      return NextResponse.json(
        { error: "Không tìm thấy sản phẩm." },
        { status: 404 }
      );
    }
    return NextResponse.json(serializeProduct(doc as Record<string, unknown>));
  } catch {
    return NextResponse.json(
      { error: "Không lấy được sản phẩm." },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request, { params }: Context) {
  const { id } = await params;
  if (!isValidId(id)) {
    return NextResponse.json({ error: "ID không hợp lệ." }, { status: 400 });
  }
  try {
    const body = await req.json();
    const result = validateProduct(body);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    await connectDB();

    // SKU phải unique giữa các sản phẩm khác.
    const clash = await Product.findOne({
      sku: result.data.sku,
      _id: { $ne: id },
    }).lean();
    if (clash) {
      return NextResponse.json(
        { error: `SKU "${result.data.sku}" đã tồn tại.` },
        { status: 409 }
      );
    }

    const updated = await Product.findByIdAndUpdate(id, result.data, {
      new: true,
      runValidators: true,
    }).lean();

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
      { error: "Không cập nhật được sản phẩm." },
      { status: 500 }
    );
  }
}

export async function DELETE(_req: Request, { params }: Context) {
  const { id } = await params;
  if (!isValidId(id)) {
    return NextResponse.json({ error: "ID không hợp lệ." }, { status: 400 });
  }
  try {
    await connectDB();
    const deleted = await Product.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json(
        { error: "Không tìm thấy sản phẩm." },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Không xóa được sản phẩm." },
      { status: 500 }
    );
  }
}
