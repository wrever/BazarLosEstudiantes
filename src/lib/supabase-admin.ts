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
  const name = file.name.toLowerCase();
  const type = file.type || "";
  const looksPng = type.includes("png") || name.endsWith(".png");
  const looksWebp = type.includes("webp") || name.endsWith(".webp");
  const looksJpg =
    type.includes("jpeg") ||
    type.includes("jpg") ||
    name.endsWith(".jpg") ||
    name.endsWith(".jpeg");
  if (!looksPng && !looksWebp && !looksJpg) {
    throw new Error("Solo se permiten imágenes JPG, PNG o WEBP.");
  }

  const supabase = getSupabaseAdmin();
  const ext = looksPng ? "png" : looksWebp ? "webp" : "jpg";
  const contentType = looksPng
    ? "image/png"
    : looksWebp
      ? "image/webp"
      : "image/jpeg";
  const path = `products/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  const buffer = Buffer.from(await file.arrayBuffer());
  const { error } = await supabase.storage
    .from("product-images")
    .upload(path, buffer, { contentType, upsert: false });

  if (error) {
    throw new Error(`No se pudo subir la imagen: ${error.message}`);
  }

  const { data } = supabase.storage.from("product-images").getPublicUrl(path);
  return data.publicUrl;
}
