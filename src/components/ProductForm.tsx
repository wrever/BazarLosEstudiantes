"use client";

import { useActionState } from "react";
import type { Category, Product } from "@prisma/client";
import { saveProduct, type ActionState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const initial: ActionState = { ok: true };

export function ProductForm({
  categories,
  product,
}: {
  categories: Category[];
  product?: Product;
}) {
  const isEdit = Boolean(product);
  const [state, action, pending] = useActionState(saveProduct, initial);

  return (
    <form action={action} encType="multipart/form-data">
      <Card className="rounded-2xl border-border/70 shadow-sm">
        <CardHeader>
          <CardTitle className="font-[family-name:var(--font-display)]">
            {isEdit ? "Datos del producto" : "Nuevo producto"}
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          {product ? <input type="hidden" name="id" value={product.id} /> : null}

          {state?.message ? (
            <div className="md:col-span-2 rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {state.message}
            </div>
          ) : null}

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="name">Nombre</Label>
            <Input
              id="name"
              name="name"
              required
              defaultValue={product?.name}
              className="h-11 rounded-xl"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="categoryId">Categoría</Label>
            <select
              id="categoryId"
              name="categoryId"
              required
              defaultValue={product?.categoryId}
              className="flex h-11 w-full rounded-xl border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <option value="">Selecciona…</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="price">Precio (CLP)</Label>
            <Input
              id="price"
              name="price"
              type="number"
              min={0}
              step={1}
              required
              defaultValue={product?.price ?? ""}
              className="h-11 rounded-xl"
            />
          </div>

          {!isEdit ? (
            <div className="space-y-2">
              <Label htmlFor="initialStock">Stock inicial</Label>
              <Input
                id="initialStock"
                name="initialStock"
                type="number"
                min={0}
                step={1}
                defaultValue={0}
                required
                className="h-11 rounded-xl"
              />
            </div>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="minStock">Stock mínimo (aviso)</Label>
            <Input
              id="minStock"
              name="minStock"
              type="number"
              min={0}
              step={1}
              defaultValue={product?.minStock ?? 5}
              required
              className="h-11 rounded-xl"
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="imageFile">Imagen del producto</Label>
            <Input
              id="imageFile"
              name="imageFile"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="h-11 rounded-xl file:mr-3 file:rounded-lg file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:text-sm"
            />
            <p className="text-xs text-muted-foreground">
              Sube JPG/PNG/WEBP (máx. 2 MB). Opcional: también puedes pegar una
              URL abajo.
            </p>
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="imageUrl">URL de imagen (opcional)</Label>
            <Input
              id="imageUrl"
              name="imageUrl"
              type="url"
              placeholder="https://..."
              defaultValue={product?.imageUrl ?? ""}
              className="h-11 rounded-xl"
            />
            {product?.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.imageUrl}
                alt="Vista previa"
                className="mt-2 h-24 w-24 rounded-xl object-cover ring-1 ring-border"
              />
            ) : null}
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="description">Descripción</Label>
            <Textarea
              id="description"
              name="description"
              required
              defaultValue={product?.description}
              className="min-h-28 rounded-xl"
            />
          </div>

          {isEdit ? (
            <div className="flex items-center gap-2 md:col-span-2">
              <input
                id="active"
                name="active"
                type="checkbox"
                defaultChecked={product?.active}
                className="size-4 rounded border-input accent-primary"
              />
              <Label htmlFor="active" className="font-normal">
                Visible en el catálogo
              </Label>
            </div>
          ) : null}
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={pending} className="rounded-full px-6">
            {pending
              ? "Guardando…"
              : isEdit
                ? "Guardar cambios"
                : "Crear producto"}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
