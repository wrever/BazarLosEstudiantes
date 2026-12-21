"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import type { Category, Product } from "@prisma/client";
import { ImagePlus, Trash2 } from "lucide-react";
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
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(product?.imageUrl ?? null);
  const [removeImage, setRemoveImage] = useState(false);
  const [fileName, setFileName] = useState("");

  useEffect(() => {
    return () => {
      if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function onFileChange(file: File | null) {
    if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
    if (!file) {
      setPreview(removeImage ? null : (product?.imageUrl ?? null));
      setFileName("");
      return;
    }
    setRemoveImage(false);
    setFileName(file.name);
    setPreview(URL.createObjectURL(file));
  }

  function clearImage() {
    if (fileRef.current) fileRef.current.value = "";
    if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
    setPreview(null);
    setFileName("");
    setRemoveImage(true);
  }

  return (
    <form action={action}>
      <Card className="rounded-2xl border-border/70 shadow-sm">
        <CardHeader>
          <CardTitle className="font-[family-name:var(--font-display)]">
            {isEdit ? "Datos del producto" : "Nuevo producto"}
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          {product ? <input type="hidden" name="id" value={product.id} /> : null}
          <input type="hidden" name="removeImage" value={removeImage ? "1" : "0"} />
          {product?.imageUrl ? (
            <input type="hidden" name="imageUrl" value={product.imageUrl} />
          ) : null}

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

          <div className="space-y-3 md:col-span-2">
            <Label>Imagen del producto</Label>
            <div className="flex flex-col gap-4 rounded-2xl border border-dashed border-border bg-muted/30 p-4 sm:flex-row sm:items-center">
              <div className="flex h-36 w-full items-center justify-center overflow-hidden rounded-xl bg-card ring-1 ring-border sm:w-36">
                {preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={preview}
                    alt="Vista previa"
                    className="size-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-1 px-3 text-center text-muted-foreground">
                    <ImagePlus className="size-7" />
                    <span className="text-xs">Sin imagen</span>
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col gap-2">
                <input
                  ref={fileRef}
                  id="imageFile"
                  name="imageFile"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
                />
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="rounded-full"
                    onClick={() => fileRef.current?.click()}
                  >
                    <ImagePlus className="size-4" />
                    {preview ? "Cambiar imagen" : "Subir imagen"}
                  </Button>
                  {preview ? (
                    <Button
                      type="button"
                      variant="ghost"
                      className="rounded-full"
                      onClick={clearImage}
                    >
                      <Trash2 className="size-4" />
                      Quitar
                    </Button>
                  ) : null}
                </div>
                <p className="text-xs text-muted-foreground">
                  JPG, PNG o WEBP. Máximo 2 MB.
                  {fileName ? ` Archivo: ${fileName}` : ""}
                </p>
              </div>
            </div>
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
