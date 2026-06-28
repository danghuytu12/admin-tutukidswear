import { getProducts } from "@/lib/products";
import { InventoryTable } from "@/components/inventory-table";

export const dynamic = "force-dynamic";

export default async function InventoryPage() {
  const products = await getProducts();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Hàng tồn</h1>
        <p className="text-muted-foreground text-sm">
          Cập nhật nhanh số lượng tồn kho và theo dõi cảnh báo sắp hết hàng.
        </p>
      </div>
      <InventoryTable products={products} />
    </div>
  );
}
