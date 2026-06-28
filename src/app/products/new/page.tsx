import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProductForm } from "@/components/product-form";

export default function NewProductPage() {
  return (
    <div className="space-y-6 max-w-2xl">
      <div className="space-y-2">
        <Link
          href="/products"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Quay lại danh sách
        </Link>
        <h1 className="text-2xl font-bold">Thêm sản phẩm</h1>
        <p className="text-muted-foreground text-sm">
          Điền thông tin để tạo sản phẩm mới.
        </p>
      </div>
      <ProductForm />
    </div>
  );
}
