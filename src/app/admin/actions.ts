"use server";

import bcrypt from "bcryptjs";
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { MovementType } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import { applyStockMovement, isPrismaUniqueError } from "@/lib/inventory";
import { cancelSale, isSaleChannel, registerSale } from "@/lib/sales";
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
    const removeImage = String(formData.get("removeImage") ?? "") === "1";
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
      removeImage && !file
        ? null
        : imageUrlField || existing?.imageUrl || null,
    );

    const slug = slugify(name);
    if (!slug) {
      return {
        ok: false,
        message: "El nombre debe incluir letras o números.",
      };
    }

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
  revalidatePath("/producto");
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
  revalidatePath("/admin/inventario");
}

export async function createCategory(
  _prev: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) {
    return { ok: false, message: "Nombre de categoría requerido." };
  }

  const slug = slugify(name);
  if (!slug) {
    return {
      ok: false,
      message: "Usa un nombre con letras o números.",
    };
  }

  try {
    await prisma.category.create({
      data: { name, slug },
    });
  } catch (error) {
    if (isPrismaUniqueError(error)) {
      return { ok: false, message: "Esa categoría ya existe." };
    }
    const msg =
      error instanceof Error
        ? error.message
        : "No se pudo crear la categoría.";
    return { ok: false, message: msg };
  }

  revalidatePath("/admin/productos");
  revalidatePath("/");
  return { ok: true, message: "Categoría creada." };
}

export async function changePassword(
  _prev: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireAdmin();
  const userId = session.user.id;
  if (!userId) {
    return { ok: false, message: "Sesión inválida. Vuelve a iniciar sesión." };
  }

  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!currentPassword || !newPassword || !confirmPassword) {
    return { ok: false, message: "Completa todos los campos." };
  }
  if (newPassword.length < 6) {
    return {
      ok: false,
      message: "La nueva contraseña debe tener al menos 6 caracteres.",
    };
  }
  if (newPassword !== confirmPassword) {
    return { ok: false, message: "La confirmación no coincide." };
  }
  if (currentPassword === newPassword) {
    return {
      ok: false,
      message: "La nueva contraseña debe ser distinta a la actual.",
    };
  }

  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return { ok: false, message: "Usuario no encontrado." };
    }

    const ok = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!ok) {
      return { ok: false, message: "La contraseña actual no es correcta." };
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });
  } catch (error) {
    const msg =
      error instanceof Error
        ? error.message
        : "No se pudo cambiar la contraseña.";
    return { ok: false, message: msg };
  }

  return {
    ok: true,
    message: "Contraseña actualizada. Úsala en el próximo ingreso.",
  };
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

export async function registerSaleAction(
  _prev: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  try {
    const channel = String(formData.get("channel") ?? "");
    const note = String(formData.get("note") ?? "").trim() || undefined;
    const productIds = formData.getAll("productId").map(String);
    const quantities = formData.getAll("quantity").map((value) => Number(value));

    if (!isSaleChannel(channel)) {
      return { ok: false, message: "Elige cómo se concretó la venta." };
    }
    if (productIds.length === 0 || productIds.length !== quantities.length) {
      return { ok: false, message: "Agrega al menos un producto vendido." };
    }

    await registerSale({
      channel,
      note,
      lines: productIds.map((productId, index) => ({
        productId,
        quantity: quantities[index],
      })),
    });
  } catch (error) {
    const msg =
      error instanceof Error ? error.message : "No se pudo registrar la venta.";
    return { ok: false, message: msg };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/ventas");
  revalidatePath("/admin/inventario");
  revalidatePath("/admin/movimientos");
  revalidatePath("/admin/productos");
  redirect("/admin/ventas?ok=1");
}

export async function cancelSaleAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  try {
    await cancelSale(id);
  } catch {
    redirect("/admin/ventas?error=anular");
  }

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/ventas");
  revalidatePath("/admin/inventario");
  revalidatePath("/admin/movimientos");
  revalidatePath("/admin/productos");
  redirect("/admin/ventas?ok=anulada");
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
