"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { ProductDTO, VariantDTO } from "@/lib/models/Product";
import { LOW_STOCK_THRESHOLD } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Check, AlertTriangle } from "lucide-react";

/** Thẻ tồn kho cho một sản phẩm: chỉnh số lượng từng biến thể rồi lưu. */
function ProductStockCard({
  product,
  onPreview,
}: {
  product: ProductDTO;
  onPreview: (src: string) => void;
}) {
  const router = useRouter();
  const [variants, setVariants] = useState<VariantDTO[]>(product.variants);
  const [saving, setSaving] = useState(false);

  const total = variants.reduce((sum, v) => sum + (Number(v.quantity) || 0), 0);
  const low = total <= LOW_STOCK_THRESHOLD;
  const dirty =
    JSON.stringify(variants) !== JSON.stringify(product.variants);

  function setQty(index: number, value: string) {
    setVariants((vs) =>
      vs.map((v, i) =>
        i === index ? { ...v, quantity: Number(value) } : v
      )
    );
  }

  async function save() {
    if (variants.some((v) => !Number.isFinite(v.quantity) || v.quantity < 0)) {
      toast.error("Số lượng phải là số không âm.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/products/${product._id}/variants`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variants }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Không cập nhật được.");
        return;
      }
      toast.success(`Đã cập nhật tồn kho “${product.name}”.`);
      router.refresh();
    } catch {
      toast.error("Không kết nối được máy chủ.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-3 pb-3">
        <div className="flex items-center gap-3 min-w-0">
          {product.images[0] ? (
            <button
              type="button"
              onClick={() => onPreview(product.images[0])}
              className="shrink-0 cursor-zoom-in"
              aria-label={`Xem ảnh ${product.name}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={product.images[0]}
                alt={product.name}
                className="size-10 rounded object-cover border hover:ring-2 hover:ring-primary transition"
              />
            </button>
          ) : null}
          <div className="min-w-0">
            <CardTitle className="text-base truncate">{product.name}</CardTitle>
            <p className="text-xs text-muted-foreground">{product.sku}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {low ? (
            <Badge variant="destructive" className="gap-1">
              <AlertTriangle className="size-3" />
              Sắp hết · {total}
            </Badge>
          ) : (
            <Badge variant="secondary">Tồn: {total}</Badge>
          )}
          <Button
            size="sm"
            variant={dirty ? "default" : "ghost"}
            disabled={!dirty || saving}
            onClick={save}
          >
            <Check className="size-4" />
            Lưu
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {variants.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Sản phẩm chưa có biến thể nào.
          </p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {variants.map((v, i) => (
              <div
                key={i}
                className="flex items-center gap-2 rounded-md border px-3 py-2"
              >
                <span className="text-sm flex-1 truncate">
                  {v.size} · {v.color}
                </span>
                <Input
                  type="number"
                  min="0"
                  value={String(v.quantity)}
                  onChange={(e) => setQty(i, e.target.value)}
                  className="w-20 text-right"
                />
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function InventoryTable({ products }: { products: ProductDTO[] }) {
  const [search, setSearch] = useState("");
  const [onlyLow, setOnlyLow] = useState(false);
  // Ảnh đang xem phóng to (null = đóng).
  const [preview, setPreview] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q);
      const matchesLow = !onlyLow || p.totalStock <= LOW_STOCK_THRESHOLD;
      return matchesQuery && matchesLow;
    });
  }, [products, search, onlyLow]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
        <Input
          placeholder="Tìm theo tên hoặc SKU..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="sm:max-w-xs"
        />
        <Button
          variant={onlyLow ? "default" : "outline"}
          onClick={() => setOnlyLow((v) => !v)}
          className="sm:ml-auto"
        >
          <AlertTriangle className="size-4" />
          Chỉ sắp hết hàng
        </Button>
      </div>

      {filtered.length === 0 ? (
        <p className="text-center text-muted-foreground py-10">
          Không có sản phẩm nào.
        </p>
      ) : (
        <div className="grid gap-4">
          {filtered.map((p) => (
            <ProductStockCard key={p._id} product={p} onPreview={setPreview} />
          ))}
        </div>
      )}

      <p className="text-sm text-muted-foreground">
        Sửa số lượng ở từng biến thể rồi bấm “Lưu”.
      </p>

      <Dialog open={preview !== null} onOpenChange={(o) => !o && setPreview(null)}>
        <DialogContent className="max-w-3xl p-2 sm:p-4">
          <DialogTitle className="sr-only">Xem ảnh phóng to</DialogTitle>
          {preview && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={preview}
              alt="Ảnh phóng to"
              className="w-full max-h-[80vh] object-contain rounded-md"
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
