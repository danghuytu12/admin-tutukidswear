"use client";

import type { VariantDTO } from "@/lib/models/Product";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash2 } from "lucide-react";

interface Props {
  value: VariantDTO[];
  onChange: (variants: VariantDTO[]) => void;
}

const emptyVariant: VariantDTO = { size: "", color: "", quantity: 0 };

export function VariantEditor({ value, onChange }: Props) {
  function update(index: number, patch: Partial<VariantDTO>) {
    onChange(value.map((v, i) => (i === index ? { ...v, ...patch } : v)));
  }

  function addRow() {
    onChange([...value, { ...emptyVariant }]);
  }

  function removeRow(index: number) {
    onChange(value.filter((_, i) => i !== index));
  }

  const total = value.reduce((sum, v) => sum + (Number(v.quantity) || 0), 0);

  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between">
        <Label>Biến thể (size · màu · số lượng)</Label>
        <span className="text-sm text-muted-foreground">
          Tổng tồn: <span className="font-medium text-foreground">{total}</span>
        </span>
      </div>

      <div className="rounded-md border divide-y">
        {value.length === 0 ? (
          <p className="text-sm text-muted-foreground px-3 py-4 text-center">
            Chưa có biến thể nào. Bấm “Thêm biến thể” để bắt đầu.
          </p>
        ) : (
          value.map((v, i) => (
            <div
              key={i}
              className="flex flex-col sm:flex-row gap-2 p-2 items-start sm:items-center"
            >
              <Input
                placeholder="Size (vd: M, L, 42)"
                value={v.size}
                onChange={(e) => update(i, { size: e.target.value })}
                className="sm:flex-1"
              />
              <Input
                placeholder="Màu (vd: Đỏ)"
                value={v.color}
                onChange={(e) => update(i, { color: e.target.value })}
                className="sm:flex-1"
              />
              <Input
                type="number"
                min="0"
                placeholder="SL"
                value={String(v.quantity)}
                onChange={(e) =>
                  update(i, { quantity: Number(e.target.value) })
                }
                className="sm:w-24"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => removeRow(i)}
                aria-label="Xóa biến thể"
              >
                <Trash2 className="size-4 text-destructive" />
              </Button>
            </div>
          ))
        )}
      </div>

      <div>
        <Button type="button" variant="outline" size="sm" onClick={addRow}>
          <Plus className="size-4" />
          Thêm biến thể
        </Button>
      </div>
    </div>
  );
}
