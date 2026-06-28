import { getProducts } from "@/lib/products";
import { ProductsTable } from "@/components/products-table";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const products = await getProducts();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Sản phẩm</h1>
        <p className="text-muted-foreground text-sm">
          Thêm, sửa, xóa và tìm kiếm sản phẩm.
        </p>
      </div>
      <ProductsTable products={products} />
    </div>
  );
}
