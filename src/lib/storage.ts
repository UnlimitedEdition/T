import { supabase } from "./supabase";

const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export class UploadError extends Error {
  constructor(
    message: string,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = "UploadError";
  }
}

export function validateImageFile(file: File): void {
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new UploadError("Slika mora biti manja od 2 MB.");
  }
  if (!ALLOWED_MIME.includes(file.type)) {
    throw new UploadError("Dozvoljeni formati: JPG, PNG, WebP, GIF.");
  }
}

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
}

/**
 * Upload a file to a Supabase Storage bucket and return its public URL.
 * Throws `UploadError` on validation or upload failure.
 */
export async function uploadPublicImage(
  bucket: "materials" | "gallery-images" | "reviews",
  file: File,
  prefix = "upload",
): Promise<string> {
  validateImageFile(file);

  const path = `${prefix}-${Date.now()}-${sanitizeFileName(file.name)}`;
  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(path, file, { cacheControl: "3600", upsert: false });
  if (uploadError) throw new UploadError("Upload nije uspeo.", uploadError);

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  if (!data.publicUrl) throw new UploadError("Ne mogu da dobijem javni URL.");
  return data.publicUrl;
}
