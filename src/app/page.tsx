import Link from "next/link";
import { getProducts } from "@/lib/products";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Package, DollarSign, AlertTriangle } from "lucide-react";
import { LOW_STOCK_THRESHOLD } from "@/lib/constants";

export const dynamic = "force-dynamic";

function formatVND(n: number): string {
  return n.toLocaleString("vi-VN") + "₫";
}

export default async function DashboardPage() {
  const products = await getProducts();

  const totalProducts = products.length;
  const totalValue = products.reduce(
    (sum, p) => sum + p.price * p.totalStock,
    0
  );
  const lowStock = products.filter((p) => p.totalStock <= LOW_STOCK_THRESHOLD);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Tổng quan</h1>
        <p className="text-muted-foreground text-sm">
          Tình hình sản phẩm và hàng tồn kho.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Tổng sản phẩm
            </CardTitle>
            <Package className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalProducts}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Giá trị tồn kho
            </CardTitle>
            <DollarSign className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{formatVND(totalValue)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Sắp hết hàng
            </CardTitle>
            <AlertTriangle className="size-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{lowStock.length}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Sản phẩm sắp hết hàng</CardTitle>
          <CardDescription>
            Tồn kho ở mức bằng hoặc dưới ngưỡng cảnh báo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {lowStock.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">
              🎉 Không có sản phẩm nào sắp hết hàng.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sản phẩm</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead className="text-right">Tồn kho</TableHead>
                  <TableHead className="text-right">Ngưỡng</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lowStock.map((p) => (
                  <TableRow key={p._id}>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {p.sku}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant="destructive">{p.totalStock}</Badge>
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {LOW_STOCK_THRESHOLD}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <p className="text-sm text-muted-foreground">
        Quản lý chi tiết tại trang{" "}
        <Link href="/products" className="underline font-medium">
          Sản phẩm
        </Link>{" "}
        và{" "}
        <Link href="/inventory" className="underline font-medium">
          Hàng tồn
        </Link>
        .
      </p>
    </div>
  );
}
