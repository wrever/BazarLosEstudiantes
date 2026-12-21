import { cancelSaleAction } from "@/app/admin/actions";
import { SaleForm } from "@/components/SaleForm";
import { formatCLP } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { saleChannelLabel } from "@/lib/sales";
import {
  formatSantiagoDateTime,
  isYm,
  isYmd,
  monthInSantiago,
  santiagoDayRange,
  santiagoMonthRange,
  santiagoWeekRange,
  santiagoYearRange,
  todayInSantiago,
} from "@/lib/santiago-time";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const metadata = { title: "Ventas" };

type SearchParams = Promise<{
  ok?: string;
  error?: string;
  periodo?: string;
  fecha?: string;
  mes?: string;
  producto?: string;
}>;

function resolveRange(params: {
  periodo?: string;
  fecha?: string;
  mes?: string;
}) {
  const periodo = params.periodo || "hoy";
  const today = todayInSantiago();

  if (periodo === "dia" && params.fecha && isYmd(params.fecha)) {
    return { periodo, label: `Día ${params.fecha}`, ...santiagoDayRange(params.fecha) };
  }
  if (periodo === "mes-elegido" && params.mes && isYm(params.mes)) {
    return { periodo, label: `Mes ${params.mes}`, ...santiagoMonthRange(params.mes) };
  }
  if (periodo === "semana") {
    const week = santiagoWeekRange();
    return { periodo, label: "Esta semana", start: week.start, end: week.end };
  }
  if (periodo === "mes") {
    const month = monthInSantiago();
    return { periodo, label: "Este mes", ...santiagoMonthRange(month) };
  }
  if (periodo === "anio") {
    const year = Number(today.slice(0, 4));
    return { periodo, label: "Este año", ...santiagoYearRange(year) };
  }
  if (periodo === "todo") {
    return { periodo, label: "Todas", start: undefined, end: undefined };
  }

  return { periodo: "hoy", label: "Hoy", ...santiagoDayRange(today) };
}

export default async function SalesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const range = resolveRange(params);
  const productId = (params.producto ?? "").trim();

  const products = await prisma.product.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, stock: true, price: true },
  });

  const sales = await prisma.sale.findMany({
    where: {
      ...(range.start && range.end
        ? { createdAt: { gte: range.start, lt: range.end } }
        : {}),
      ...(productId ? { items: { some: { productId } } } : {}),
    },
    include: {
      items: { include: { product: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const activeSales = sales.filter((sale) => !sale.cancelledAt);
  const units = activeSales.reduce(
    (sum, sale) =>
      sum + sale.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0,
  );
  const amount = activeSales.reduce((sum, sale) => sum + sale.total, 0);

  const periods = [
    { id: "hoy", label: "Hoy" },
    { id: "semana", label: "Semana" },
    { id: "mes", label: "Mes" },
    { id: "anio", label: "Año" },
    { id: "todo", label: "Todas" },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Ventas</h1>
        <p className="text-muted-foreground">
          Cuando concretes una venta, por ejemplo por WhatsApp, regístrala aquí.
          El stock baja y queda el movimiento.
        </p>
      </div>

      {params.ok === "1" ? (
        <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          Venta registrada. El stock y el movimiento ya quedaron actualizados.
        </div>
      ) : null}
      {params.ok === "anulada" ? (
        <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          Venta anulada. El stock volvió a entrar.
        </div>
      ) : null}
      {params.error === "anular" ? (
        <div className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          No se pudo anular la venta.
        </div>
      ) : null}

      <Card className="rounded-2xl border-border/70 shadow-sm">
        <CardHeader>
          <CardTitle className="font-[family-name:var(--font-display)]">
            Registrar venta
          </CardTitle>
          <CardDescription>
            Puedes sumar varios productos en la misma venta. Si no hay stock, el
            sistema lo avisa y no descuenta nada.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SaleForm products={products} />
        </CardContent>
      </Card>

      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="rounded-2xl border-border/70 shadow-sm">
          <CardHeader className="pb-2">
            <CardDescription>Ventas · {range.label}</CardDescription>
            <CardTitle className="font-[family-name:var(--font-display)] text-3xl">
              {activeSales.length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="rounded-2xl border-border/70 shadow-sm">
          <CardHeader className="pb-2">
            <CardDescription>Unidades</CardDescription>
            <CardTitle className="font-[family-name:var(--font-display)] text-3xl">
              {units}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="rounded-2xl border-border/70 shadow-sm">
          <CardHeader className="pb-2">
            <CardDescription>Total</CardDescription>
            <CardTitle className="font-[family-name:var(--font-display)] text-3xl">
              {formatCLP(amount)}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card className="rounded-2xl border-border/70 shadow-sm">
        <CardContent className="space-y-4 pt-6">
          <div className="flex flex-wrap gap-2">
            {periods.map((period) => (
              <Button
                key={period.id}
                asChild
                size="sm"
                variant={range.periodo === period.id ? "default" : "outline"}
                className="rounded-full"
              >
                <a href={`/admin/ventas?periodo=${period.id}`}>{period.label}</a>
              </Button>
            ))}
          </div>

          <div className="grid gap-3 lg:grid-cols-3">
            <form method="get" className="space-y-2">
              <Label htmlFor="fecha">Un día</Label>
              <Input
                id="fecha"
                name="fecha"
                type="date"
                defaultValue={params.fecha || todayInSantiago()}
                className="rounded-xl"
              />
              <input type="hidden" name="periodo" value="dia" />
              {productId ? (
                <input type="hidden" name="producto" value={productId} />
              ) : null}
              <Button type="submit" variant="outline" className="w-full rounded-full">
                Ver ese día
              </Button>
            </form>
            <form method="get" className="space-y-2">
              <Label htmlFor="mes">Un mes</Label>
              <Input
                id="mes"
                name="mes"
                type="month"
                defaultValue={params.mes || monthInSantiago()}
                className="rounded-xl"
              />
              <input type="hidden" name="periodo" value="mes-elegido" />
              {productId ? (
                <input type="hidden" name="producto" value={productId} />
              ) : null}
              <Button type="submit" variant="outline" className="w-full rounded-full">
                Ver ese mes
              </Button>
            </form>
            <form method="get" className="space-y-2">
              <Label htmlFor="producto">Producto</Label>
              <select
                id="producto"
                name="producto"
                defaultValue={productId}
                className="flex h-9 w-full rounded-xl border border-input bg-transparent px-3 text-sm"
              >
                <option value="">Todos</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </select>
              <input type="hidden" name="periodo" value={range.periodo} />
              {params.fecha ? (
                <input type="hidden" name="fecha" value={params.fecha} />
              ) : null}
              {params.mes ? (
                <input type="hidden" name="mes" value={params.mes} />
              ) : null}
              <Button type="submit" className="w-full rounded-full">
                Filtrar producto
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border/70 shadow-sm">
        <CardHeader>
          <CardTitle className="font-[family-name:var(--font-display)]">
            Historial · {range.label}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {sales.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">
              No hay ventas en este período.
            </p>
          ) : (
            sales.map((sale) => (
              <div
                key={sale.id}
                className="rounded-2xl border border-border/70 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">
                      {formatSantiagoDateTime(sale.createdAt)} ·{" "}
                      {saleChannelLabel(sale.channel)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {sale.note || "Sin nota"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {sale.cancelledAt ? (
                      <Badge variant="secondary">Anulada</Badge>
                    ) : (
                      <Badge>Concretada</Badge>
                    )}
                    <span className="font-semibold">{formatCLP(sale.total)}</span>
                  </div>
                </div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Producto</TableHead>
                      <TableHead>Cantidad</TableHead>
                      <TableHead>Precio</TableHead>
                      <TableHead>Subtotal</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sale.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.product.name}</TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell>{formatCLP(item.unitPrice)}</TableCell>
                        <TableCell>{formatCLP(item.lineTotal)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {!sale.cancelledAt ? (
                  <form action={cancelSaleAction} className="mt-3">
                    <input type="hidden" name="id" value={sale.id} />
                    <Button
                      type="submit"
                      size="sm"
                      variant="ghost"
                      className="rounded-full"
                    >
                      Anular venta
                    </Button>
                  </form>
                ) : null}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
