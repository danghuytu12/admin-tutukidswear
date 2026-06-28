"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { ProductDTO } from "@/lib/models/Product";
import { LOW_STOCK_THRESHOLD } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, ImageIcon } from "lucide-react";

function formatVND(n: number): string {
  return n.toLocaleString("vi-VN") + "₫";
}

export function ProductsTable({ products }: { products: ProductDTO[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [deleting, setDeleting] = useState<ProductDTO | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  // Ảnh đang xem phóng to ở màn list (null = đóng).
  const [preview, setPreview] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q);
      const matchesStatus = status === "all" || p.status === status;
      return matchesQuery && matchesStatus;
    });
  }, [products, search, status]);

  async function confirmDelete() {
    if (!deleting) return;
    setDeletePending(true);
    try {
      const res = await fetch(`/api/products/${deleting._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Không xóa được.");
        return;
      }
      toast.success("Đã xóa sản phẩm.");
      setDeleting(null);
      router.refresh();
    } catch {
      toast.error("Không kết nối được máy chủ.");
    } finally {
      setDeletePending(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
        <Input
          placeholder="Tìm theo tên hoặc SKU..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="sm:max-w-xs"
        />
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="sm:w-36">
            <SelectValue placeholder="Trạng thái" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả</SelectItem>
            <SelectItem value="active">Đang bán</SelectItem>
            <SelectItem value="inactive">Ngừng bán</SelectItem>
          </SelectContent>
        </Select>
        <Button asChild className="sm:ml-auto">
          <Link href="/products/new">
            <Plus className="size-4" />
            Thêm sản phẩm
          </Link>
        </Button>
      </div>

      <div className="rounded-lg border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-14">Ảnh</TableHead>
              <TableHead>Sản phẩm</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead className="text-right">Giá</TableHead>
              <TableHead className="text-right">Giá FB</TableHead>
              <TableHead className="text-right">Tồn kho</TableHead>
              <TableHead>Biến thể</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={9}
                  className="text-center text-muted-foreground py-10"
                >
                  Không có sản phẩm nào.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((p) => {
                const low = p.totalStock <= LOW_STOCK_THRESHOLD;
                return (
                  <TableRow key={p._id}>
                    <TableCell>
                      {p.images[0] ? (
                        <button
                          type="button"
                          onClick={() => setPreview(p.images[0])}
                          className="block cursor-zoom-in"
                          aria-label={`Xem ảnh ${p.name}`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="size-10 rounded object-cover border hover:ring-2 hover:ring-primary transition"
                          />
                        </button>
                      ) : (
                        <div className="size-10 rounded border bg-muted flex items-center justify-center text-muted-foreground">
                          <ImageIcon className="size-4" />
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {p.sku}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatVND(p.price)}
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {p.fbPrice ? formatVND(p.fbPrice) : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <span className={low ? "text-destructive font-medium" : ""}>
                        {p.totalStock}
                      </span>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {p.variants.length} loại
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          p.status === "active" ? "default" : "secondary"
                        }
                      >
                        {p.status === "active" ? "Đang bán" : "Ngừng bán"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          asChild
                          aria-label="Sửa"
                        >
                          <Link href={`/products/${p._id}/edit`}>
                            <Pencil className="size-4" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleting(p)}
                          aria-label="Xóa"
                        >
                          <Trash2 className="size-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <p className="text-sm text-muted-foreground">
        Hiển thị {filtered.length} / {products.length} sản phẩm.
      </p>

      <Dialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xóa sản phẩm?</DialogTitle>
            <DialogDescription>
              Bạn có chắc muốn xóa “{deleting?.name}”? Hành động này không thể
              hoàn tác.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>
              Hủy
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={deletePending}
            >
              {deletePending ? "Đang xóa..." : "Xóa"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
