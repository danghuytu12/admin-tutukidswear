"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import type { ProductDTO, VariantDTO } from "@/lib/models/Product";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ImageUploader } from "@/components/image-uploader";
import { VariantEditor } from "@/components/variant-editor";

interface Props {
  /** Sản phẩm cần sửa; bỏ trống = tạo mới. */
  product?: ProductDTO | null;
}

interface FormState {
  name: string;
  sku: string;
  price: string;
  fbPrice: string;
  description: string;
  status: "active" | "inactive";
  images: string[];
  variants: VariantDTO[];
}

function initialForm(product?: ProductDTO | null): FormState {
  if (!product) {
    return {
      name: "",
      sku: "",
      price: "",
      fbPrice: "",
      description: "",
      status: "active",
      images: [],
      variants: [],
    };
  }
  return {
    name: product.name,
    sku: product.sku,
    price: String(product.price),
    fbPrice: product.fbPrice ? String(product.fbPrice) : "",
    description: product.description,
    status: product.status,
    images: product.images,
    variants: product.variants,
  };
}

export function ProductForm({ product }: Props) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(() => initialForm(product));
  const [saving, setSaving] = useState(false);
  const isEdit = Boolean(product);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const payload = {
      ...form,
      price: Number(form.price),
      fbPrice: form.fbPrice === "" ? 0 : Number(form.fbPrice),
    };

    const url = isEdit ? `/api/products/${product!._id}` : "/api/products";
    const method = isEdit ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error ?? "Có lỗi xảy ra.");
        return;
      }

      toast.success(isEdit ? "Đã cập nhật sản phẩm." : "Đã thêm sản phẩm.");
      router.push("/products");
      router.refresh();
    } catch {
      toast.error("Không kết nối được máy chủ.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-5">
          <div className="grid gap-2">
            <Label htmlFor="name">Tên sản phẩm *</Label>
            <Input
              id="name"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="sku">SKU *</Label>
            <Input
              id="sku"
              value={form.sku}
              onChange={(e) => update("sku", e.target.value)}
              required
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="price">Giá (₫) *</Label>
              <Input
                id="price"
                type="number"
                min="0"
                value={form.price}
                onChange={(e) => update("price", e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="fbPrice">Giá Facebook (₫)</Label>
              <Input
                id="fbPrice"
                type="number"
                min="0"
                placeholder="Để trống nếu không có"
                value={form.fbPrice}
                onChange={(e) => update("fbPrice", e.target.value)}
              />
            </div>
          </div>

          <ImageUploader
            value={form.images}
            onChange={(images) => update("images", images)}
          />

          <VariantEditor
            value={form.variants}
            onChange={(variants) => update("variants", variants)}
          />

          <div className="grid gap-2">
            <Label htmlFor="description">Mô tả</Label>
            <Textarea
              id="description"
              rows={4}
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
            />
          </div>

          <div className="grid gap-2 sm:max-w-xs">
            <Label>Trạng thái</Label>
            <Select
              value={form.status}
              onValueChange={(v) =>
                update("status", v as "active" | "inactive")
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Đang bán</SelectItem>
                <SelectItem value="inactive">Ngừng bán</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>

        <CardFooter className="gap-2">
          <Button type="submit" disabled={saving}>
            {saving ? "Đang lưu..." : isEdit ? "Lưu thay đổi" : "Thêm sản phẩm"}
          </Button>
          <Button type="button" variant="outline" asChild>
            <Link href="/products">Hủy</Link>
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
