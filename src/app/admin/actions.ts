"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { MovementType } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import { applyStockMovement, isPrismaUniqueError } from "@/lib/inventory";
import {
  isValidChileMobile,
  normalizeChilePhone,
  formatChilePhoneDisplay,
} from "@/lib/phone";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";
import { resolveProductImage } from "@/lib/upload-image";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/admin/login");
  return session;
}

export type ActionState = {
  ok: boolean;
  message?: string;
};

export async function saveProduct(
  _prev: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  try {
    const id = String(formData.get("id") ?? "");
    const name = String(formData.get("name") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const categoryId = String(formData.get("categoryId") ?? "");
    const imageUrlField = String(formData.get("imageUrl") ?? "").trim() || null;
    const imageFile = formData.get("imageFile");
    const file =
      imageFile instanceof File && imageFile.size > 0 ? imageFile : null;
    const price = Number(formData.get("price"));
    const minStock = Number(formData.get("minStock") ?? 5);
    const active =
      formData.get("active") === "on" || formData.get("active") === "true";
    const initialStock = Number(formData.get("initialStock") ?? 0);

    if (!name || !description || !categoryId) {
      return { ok: false, message: "Completa nombre, descripción y categoría." };
    }
    if (!Number.isFinite(price) || price < 0) {
      return { ok: false, message: "Precio inválido." };
    }
    if (!Number.isInteger(minStock) || minStock < 0) {
      return { ok: false, message: "Stock mínimo inválido." };
    }

    const existing = id
      ? await prisma.product.findUnique({ where: { id } })
      : null;
    const imageUrl = await resolveProductImage(
      file,
      imageUrlField || existing?.imageUrl || null,
    );

    const slug = slugify(name);

    if (id) {
      await prisma.product.update({
        where: { id },
        data: {
          name,
          slug,
          description,
          categoryId,
          imageUrl,
          price,
          minStock,
          active,
        },
      });
    } else {
      if (!Number.isInteger(initialStock) || initialStock < 0) {
        return { ok: false, message: "Stock inicial inválido." };
      }

      const product = await prisma.product.create({
        data: {
          name,
          slug,
          description,
          categoryId,
          imageUrl,
          price,
          minStock,
          active: true,
          stock: 0,
        },
      });

      if (initialStock > 0) {
        await applyStockMovement({
          productId: product.id,
          type: "ENTRADA",
          quantity: initialStock,
          note: "Stock inicial",
        });
      }
    }
  } catch (error) {
    if (isPrismaUniqueError(error)) {
      return {
        ok: false,
        message: "Ya existe un producto con un nombre muy similar.",
      };
    }
    const msg =
      error instanceof Error ? error.message : "No se pudo guardar el producto.";
    return { ok: false, message: msg };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/productos");
  revalidatePath("/admin/inventario");
  redirect("/admin/productos");
}

export async function toggleProductActive(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const active = String(formData.get("active") ?? "") === "true";

  await prisma.product.update({
    where: { id },
    data: { active: !active },
  });

  revalidatePath("/");
  revalidatePath("/admin/productos");
}

export async function createCategory(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("Nombre de categoría requerido.");

  try {
    await prisma.category.create({
      data: { name, slug: slugify(name) },
    });
  } catch (error) {
    if (isPrismaUniqueError(error)) {
      throw new Error("Esa categoría ya existe.");
    }
    throw error;
  }

  revalidatePath("/admin/productos");
  revalidatePath("/");
}

export async function registerMovement(
  _prev: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  try {
    const productId = String(formData.get("productId") ?? "");
    const type = String(formData.get("type") ?? "") as MovementType;
    const quantity = Number(formData.get("quantity"));
    const note = String(formData.get("note") ?? "").trim() || undefined;

    if (!productId) {
      return { ok: false, message: "Selecciona un producto." };
    }
    if (!["ENTRADA", "SALIDA", "AJUSTE"].includes(type)) {
      return { ok: false, message: "Tipo de movimiento inválido." };
    }
    if (!Number.isInteger(quantity)) {
      return { ok: false, message: "La cantidad debe ser un número entero." };
    }

    await applyStockMovement({ productId, type, quantity, note });
  } catch (error) {
    const msg =
      error instanceof Error
        ? error.message
        : "No se pudo registrar el movimiento.";
    return { ok: false, message: msg };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/inventario");
  revalidatePath("/admin/movimientos");
  revalidatePath("/admin/productos");
  redirect("/admin/inventario?ok=1");
}

export async function saveBusinessInfo(
  _prev: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  try {
    const phoneRaw = String(formData.get("phone") ?? "").trim();
    const whatsappRaw = String(formData.get("whatsapp") ?? "").trim();

    if (!isValidChileMobile(phoneRaw)) {
      return {
        ok: false,
        message:
          "Teléfono inválido. Usa un móvil chileno, ej. +56 9 5420 0362 (solo números, sin letras).",
      };
    }
    if (!isValidChileMobile(whatsappRaw)) {
      return {
        ok: false,
        message:
          "WhatsApp inválido. Usa un móvil chileno, ej. +56 9 5420 0362 (solo números, sin letras).",
      };
    }

    const whatsapp = normalizeChilePhone(whatsappRaw);
    const phone = formatChilePhoneDisplay(phoneRaw);

    const data = {
      name: String(formData.get("name") ?? "").trim(),
      address: String(formData.get("address") ?? "").trim(),
      hours: String(formData.get("hours") ?? "").trim(),
      phone,
      whatsapp,
      contactNote: String(formData.get("contactNote") ?? "").trim(),
      mapUrl: String(formData.get("mapUrl") ?? "").trim() || null,
    };

    if (!data.name || !data.address || !data.hours || !data.contactNote) {
      return { ok: false, message: "Completa todos los campos obligatorios." };
    }

    await prisma.businessInfo.upsert({
      where: { id: 1 },
      update: data,
      create: { id: 1, ...data },
    });
  } catch (error) {
    const msg =
      error instanceof Error ? error.message : "No se pudo guardar.";
    return { ok: false, message: msg };
  }

  revalidatePath("/");
  revalidatePath("/contacto");
  revalidatePath("/admin/negocio");
  redirect("/admin/negocio?ok=1");
}
