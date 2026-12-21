import { mkdir, writeFile } from "fs/promises";
import path from "path";

const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

function fileLooksAllowed(file: File) {
  if (ALLOWED.has(file.type)) return true;
  const name = file.name.toLowerCase();
  return (
    name.endsWith(".jpg") ||
    name.endsWith(".jpeg") ||
    name.endsWith(".png") ||
    name.endsWith(".webp")
  );
}

async function assertImage(file: File) {
  if (!file || file.size === 0) throw new Error("Selecciona una imagen.");
  if (file.size > MAX_BYTES) throw new Error("La imagen no puede superar 2 MB.");
  if (!fileLooksAllowed(file)) {
    throw new Error("Solo se permiten imágenes JPG, PNG o WEBP.");
  }
}

/** Sube imagen: Storage Supabase (si hay service role) o /public/uploads. */
export async function resolveProductImage(
  file: File | null,
  existingUrl: string | null,
): Promise<string | null> {
  if (!file || file.size === 0) return existingUrl;

  await assertImage(file);

  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (serviceKey && supabaseUrl) {
    try {
      const { uploadProductImage } = await import("@/lib/supabase-admin");
      return await uploadProductImage(file);
    } catch (error) {
      console.error("Supabase upload failed, falling back:", error);
      if (process.env.VERCEL) {
        throw new Error(
          "No se pudo subir la imagen. Intenta de nuevo con JPG, PNG o WEBP.",
        );
      }
    }
  }

  if (process.env.VERCEL) {
    throw new Error(
      "Falta configurar el almacenamiento de imágenes en el servidor.",
    );
  }

  // Fallback local / writable filesystem (dev)
  const lower = file.name.toLowerCase();
  const ext =
    file.type.includes("png") || lower.endsWith(".png")
      ? "png"
      : file.type.includes("webp") || lower.endsWith(".webp")
        ? "webp"
        : "jpg";
  const name = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(dir, name), buffer);
  return `/uploads/${name}`;
}
