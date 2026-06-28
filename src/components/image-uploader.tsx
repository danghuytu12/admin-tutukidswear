"use client";

import { useId, useState } from "react";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { fileToCompressedDataUrl } from "@/lib/image";
import { Upload, X } from "lucide-react";

interface Props {
  /** Danh sách ảnh hiện tại (data URL base64). */
  value: string[];
  onChange: (images: string[]) => void;
}

export function ImageUploader({ value, onChange }: Props) {
  // id duy nhất để <label htmlFor> mở đúng input file (native, không dùng JS .click()).
  const inputId = useId();
  const [processing, setProcessing] = useState(false);
  // Ảnh đang xem phóng to (null = đóng dialog).
  const [preview, setPreview] = useState<string | null>(null);

  async function handleFiles(input: HTMLInputElement) {
    const files = input.files;
    if (!files || files.length === 0) return;
    setProcessing(true);
    try {
      const added: string[] = [];
      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) continue;
        added.push(await fileToCompressedDataUrl(file));
      }
      onChange([...value, ...added]);
    } catch {
      toast.error("Có lỗi khi xử lý ảnh.");
    } finally {
      setProcessing(false);
      // Reset để có thể chọn lại cùng một file lần nữa.
      input.value = "";
    }
  }

  function removeAt(index: number) {
    onChange(value.filter((_, i) => i !== index));
  }

  return (
    <div className="grid gap-2">
      <Label>Hình ảnh</Label>

      <div className="flex flex-wrap gap-3">
        {value.map((src, i) => (
          <div
            key={i}
            className="relative size-24 rounded-md border overflow-hidden bg-muted group"
          >
            {/* Bấm vào ảnh để xem phóng to. */}
            <button
              type="button"
              onClick={() => setPreview(src)}
              className="size-full cursor-zoom-in"
              aria-label={`Xem ảnh ${i + 1}`}
            >
              {/* base64 data URL — dùng <img> thường để khỏi cần cấu hình next/image */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={`Ảnh ${i + 1}`}
                className="size-full object-cover transition-transform group-hover:scale-105"
              />
            </button>
            <button
              type="button"
              onClick={() => removeAt(i)}
              className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5 hover:bg-black/80"
              aria-label="Xóa ảnh"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ))}

        {/* <label> native: bấm vào sẽ mở hộp chọn file đúng 1 lần, mọi trình duyệt. */}
        <label
          htmlFor={inputId}
          aria-disabled={processing}
          className="size-24 rounded-md border-2 border-dashed flex flex-col items-center justify-center gap-1 text-muted-foreground hover:border-primary hover:text-primary transition-colors cursor-pointer aria-disabled:opacity-50 aria-disabled:cursor-not-allowed"
        >
          <Upload className="size-5" />
          <span className="text-xs">
            {processing ? "Đang xử lý..." : "Tải lên"}
          </span>
        </label>
      </div>

      <input
        id={inputId}
        type="file"
        accept="image/*"
        multiple
        disabled={processing}
        className="sr-only"
        onChange={(e) => handleFiles(e.currentTarget)}
      />
      <p className="text-xs text-muted-foreground">
        Chọn ảnh từ máy. Bấm vào ảnh để xem phóng to. Ảnh sẽ được nén tự động
        trước khi lưu.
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
