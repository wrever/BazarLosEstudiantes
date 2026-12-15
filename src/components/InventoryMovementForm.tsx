"use client";

import { useActionState, useState } from "react";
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
  const [productId, setProductId] = useState("");
  const [type, setType] = useState("ENTRADA");
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");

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
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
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
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="flex h-11 w-full rounded-xl border border-input bg-transparent px-3 text-sm"
        >
          <option value="ENTRADA">Entrada</option>
          <option value="SALIDA">Salida</option>
          <option value="AJUSTE">Ajuste (dejar en…)</option>
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="quantity">
          {type === "AJUSTE" ? "Stock objetivo" : "Cantidad"}
        </Label>
        <Input
          id="quantity"
          name="quantity"
          type="number"
          min={0}
          step={1}
          required
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          className="h-11 rounded-xl"
        />
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="note">Nota (opcional)</Label>
        <Input
          id="note"
          name="note"
          placeholder="Ej: compra a proveedor"
          value={note}
          onChange={(e) => setNote(e.target.value)}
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
