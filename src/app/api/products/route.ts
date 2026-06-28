import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Product from "@/lib/models/Product";
import { serializeProduct } from "@/lib/serialize";
import { validateProduct } from "@/lib/validateProduct";

export async function GET() {
  try {
    await connectDB();
    const docs = await Product.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json(
      docs.map((d) => serializeProduct(d as Record<string, unknown>))
    );
  } catch {
    return NextResponse.json(
      { error: "Không lấy được danh sách sản phẩm." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = validateProduct(body);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    await connectDB();

    const existing = await Product.findOne({ sku: result.data.sku }).lean();
    if (existing) {
      return NextResponse.json(
        { error: `SKU "${result.data.sku}" đã tồn tại.` },
        { status: 409 }
      );
    }

    const created = await Product.create(result.data);
    return NextResponse.json(
      serializeProduct(created.toObject()),
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Không tạo được sản phẩm." },
      { status: 500 }
    );
  }
}
