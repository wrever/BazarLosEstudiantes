"use client";

import { useActionState, useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { registerSaleAction, type ActionState } from "@/app/admin/actions";
import { formatCLP } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ProductOption = {
  id: string;
  name: string;
  stock: number;
  price: number;
};

type Line = {
  key: string;
  productId: string;
  quantity: string;
};

const initial: ActionState = { ok: true };

export function SaleForm({ products }: { products: ProductOption[] }) {
  const [state, action, pending] = useActionState(registerSaleAction, initial);
  const [channel, setChannel] = useState("WHATSAPP");
  const [note, setNote] = useState("");
  const [lines, setLines] = useState<Line[]>([
    { key: "1", productId: "", quantity: "1" },
  ]);

  const byId = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products],
  );

  const total = lines.reduce((sum, line) => {
    const product = byId.get(line.productId);
    const quantity = Number(line.quantity);
    if (!product || !Number.isInteger(quantity) || quantity <= 0) return sum;
    return sum + Math.round(product.price) * quantity;
  }, 0);

  function updateLine(key: string, patch: Partial<Line>) {
    setLines((current) =>
      current.map((line) => (line.key === key ? { ...line, ...patch } : line)),
    );
  }

  return (
    <form action={action} className="space-y-4">
      {state?.message ? (
        <div className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {state.message}
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="channel">Cómo se vendió</Label>
          <select
            id="channel"
            name="channel"
            value={channel}
            onChange={(e) => setChannel(e.target.value)}
            className="flex h-11 w-full rounded-xl border border-input bg-transparent px-3 text-sm"
          >
            <option value="WHATSAPP">WhatsApp</option>
            <option value="PRESENCIAL">Presencial</option>
            <option value="OTRO">Otro</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="note">Nota (opcional)</Label>
          <Input
            id="note"
            name="note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ej: clienta Ana, retiro en el bazar"
            className="h-11 rounded-xl"
          />
        </div>
      </div>

      <div className="space-y-3">
        {lines.map((line, index) => {
          const product = byId.get(line.productId);
          return (
            <div
              key={line.key}
              className="grid gap-3 rounded-2xl border border-border/70 p-3 md:grid-cols-[1fr_8rem_auto]"
            >
              <div className="space-y-2">
                <Label htmlFor={`product-${line.key}`}>
                  Producto {index + 1}
                </Label>
                <select
                  id={`product-${line.key}`}
                  name="productId"
                  required
                  value={line.productId}
                  onChange={(e) =>
                    updateLine(line.key, { productId: e.target.value })
                  }
                  className="flex h-11 w-full rounded-xl border border-input bg-transparent px-3 text-sm"
                >
                  <option value="" disabled>
                    Selecciona…
                  </option>
                  {products.map((item) => (
                    <option
                      key={item.id}
                      value={item.id}
                      disabled={item.stock <= 0}
                    >
                      {item.name} · stock {item.stock} · {formatCLP(item.price)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor={`qty-${line.key}`}>Cantidad</Label>
                <Input
                  id={`qty-${line.key}`}
                  name="quantity"
                  type="number"
                  min={1}
                  step={1}
                  max={product?.stock}
                  required
                  value={line.quantity}
                  onChange={(e) =>
                    updateLine(line.key, { quantity: e.target.value })
                  }
                  className="h-11 rounded-xl"
                />
              </div>
              <div className="flex items-end">
                <Button
                  type="button"
                  variant="ghost"
                  className="rounded-full"
                  disabled={lines.length === 1}
                  onClick={() =>
                    setLines((current) =>
                      current.filter((item) => item.key !== line.key),
                    )
                  }
                >
                  <Trash2 className="size-4" />
                  Quitar
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          className="rounded-full"
          onClick={() =>
            setLines((current) => [
              ...current,
              { key: String(Date.now()), productId: "", quantity: "1" },
            ])
          }
        >
          <Plus className="size-4" />
          Otro producto
        </Button>
        <p className="text-sm font-medium">Total: {formatCLP(total)}</p>
      </div>

      <Button type="submit" disabled={pending} className="rounded-full px-6">
        {pending ? "Registrando…" : "Registrar venta"}
      </Button>
    </form>
  );
}
