import { createClient } from "@supabase/supabase-js";

export function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY;

  if (!url || !key) {
    throw new Error(
      "Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY para subir imágenes.",
    );
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function uploadProductImage(file: File): Promise<string> {
  if (!file || file.size === 0) {
    throw new Error("Archivo de imagen vacío.");
  }
  if (file.size > 2 * 1024 * 1024) {
    throw new Error("La imagen no puede superar 2 MB.");
  }
  const type = file.type || "";
  if (!["image/jpeg", "image/png", "image/webp", "image/jpg"].includes(type)) {
    throw new Error("Solo se permiten imágenes JPG, PNG o WEBP.");
  }

  const supabase = getSupabaseAdmin();
  const ext = type.includes("png")
    ? "png"
    : type.includes("webp")
      ? "webp"
      : "jpg";
  const path = `products/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  const buffer = Buffer.from(await file.arrayBuffer());
  const { error } = await supabase.storage
    .from("product-images")
    .upload(path, buffer, { contentType: type, upsert: false });

  if (error) {
    throw new Error(`No se pudo subir la imagen: ${error.message}`);
  }

  const { data } = supabase.storage.from("product-images").getPublicUrl(path);
  return data.publicUrl;
}
