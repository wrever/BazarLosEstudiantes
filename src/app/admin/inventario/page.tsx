import { InventoryMovementForm } from "@/components/InventoryMovementForm";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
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

export const metadata = { title: "Inventario" };

type SearchParams = Promise<{ ok?: string }>;

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: [{ active: "desc" }, { name: "asc" }],
  });

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Inventario</h1>
        <p className="text-muted-foreground">
          Entradas, salidas o ajuste a una cantidad exacta. Sin stock negativo.
        </p>
      </div>

      {params.ok === "1" ? (
        <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          Movimiento registrado correctamente.
        </div>
      ) : null}

      <Card className="rounded-2xl border-border/70 shadow-sm">
        <CardHeader>
          <CardTitle className="font-[family-name:var(--font-display)]">
            Registrar movimiento
          </CardTitle>
          <CardDescription>
            En ajuste, la cantidad es el stock objetivo final. Una salida con
            stock 0 muestra un mensaje claro (no error de servidor). También
            puedes ajustar productos ocultos del catálogo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <InventoryMovementForm
            products={products.map((p) => ({
              id: p.id,
              name: p.active ? p.name : `${p.name} (oculto)`,
              stock: p.stock,
            }))}
          />
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border/70 shadow-sm">
        <CardHeader>
          <CardTitle className="font-[family-name:var(--font-display)]">
            Resumen de existencias
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Producto</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Mínimo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((p) => {
                const low = p.stock > 0 && p.stock <= p.minStock;
                const out = p.stock <= 0;
                return (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">
                      {p.name}
                      {!p.active ? (
                        <Badge variant="secondary" className="ml-2">
                          Oculto
                        </Badge>
                      ) : null}
                    </TableCell>
                    <TableCell>{p.category.name}</TableCell>
                    <TableCell>
                      <span className="mr-2">{p.stock}</span>
                      {out ? (
                        <Badge variant="destructive">Agotado</Badge>
                      ) : low ? (
                        <Badge variant="outline">Bajo</Badge>
                      ) : null}
                    </TableCell>
                    <TableCell>{p.minStock}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
