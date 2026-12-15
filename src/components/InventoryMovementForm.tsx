"use client";

import { useActionState } from "react";
import { registerMovement, type ActionState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ProductOption = { id: string; name: string; stock: number };

const initial: ActionState = { ok: true };

export function InventoryMovementForm({
  products,
}: {
  products: ProductOption[];
}) {
  const [state, action, pending] = useActionState(registerMovement, initial);

  return (
    <form action={action} className="grid gap-4 md:grid-cols-2">
      {state?.message ? (
        <div className="md:col-span-2 rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {state.message}
        </div>
      ) : null}

      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="productId">Producto</Label>
        <select
          id="productId"
          name="productId"
          required
          defaultValue=""
          className="flex h-11 w-full rounded-xl border border-input bg-transparent px-3 text-sm"
        >
          <option value="" disabled>
            Selecciona…
          </option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} (stock {p.stock})
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="type">Tipo</Label>
        <select
          id="type"
          name="type"
          required
          defaultValue="ENTRADA"
          className="flex h-11 w-full rounded-xl border border-input bg-transparent px-3 text-sm"
        >
          <option value="ENTRADA">Entrada</option>
          <option value="SALIDA">Salida</option>
          <option value="AJUSTE">Ajuste (dejar en…)</option>
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="quantity">Cantidad</Label>
        <Input
          id="quantity"
          name="quantity"
          type="number"
          min={0}
          step={1}
          required
          className="h-11 rounded-xl"
        />
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="note">Nota (opcional)</Label>
        <Input
          id="note"
          name="note"
          placeholder="Ej: compra a proveedor"
          className="h-11 rounded-xl"
        />
      </div>
      <div className="md:col-span-2">
        <Button type="submit" disabled={pending} className="rounded-full px-6">
          {pending ? "Registrando…" : "Registrar movimiento"}
        </Button>
      </div>
    </form>
  );
}
