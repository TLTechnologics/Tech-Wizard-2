import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { validateImageBuffer } from "@/lib/validation";

export function getUploadBaseDir(): string {
  const configured = process.env.UPLOAD_STORAGE_DIR?.trim();
  if (configured) {
    return path.isAbsolute(configured)
      ? configured
      : path.resolve(process.cwd(), configured);
  }
  return path.resolve(process.cwd(), "storage", "uploads");
}

export async function saveProjectThumbnail(
  fileBuffer: Buffer
): Promise<
  | { ok: true; storedFilename: string; mime: "image/png" | "image/jpeg" | "image/webp" }
  | { ok: false; error: string }
> {
  const validation = validateImageBuffer(fileBuffer);
  if (!validation.ok) {
    return validation;
  }

  const projectsDir = path.join(getUploadBaseDir(), "projects");
  await fs.mkdir(projectsDir, { recursive: true });

  const storedFilename = `${Date.now()}-${crypto.randomBytes(12).toString("hex")}.${validation.ext}`;
  const destination = path.join(projectsDir, storedFilename);
  await fs.writeFile(destination, fileBuffer);

  return {
    ok: true,
    storedFilename,
    mime: validation.mime,
  };
}

export async function readProjectThumbnail(storedFilename: string): Promise<{
  buffer: Buffer;
  contentType: string;
} | null> {
  const safeName = path.basename(storedFilename);
  if (safeName !== storedFilename || !/^[a-zA-Z0-9._-]+$/.test(safeName)) {
    return null;
  }
  const projectsDir = path.join(getUploadBaseDir(), "projects");
  const fullPath = path.resolve(projectsDir, safeName);
  if (!fullPath.startsWith(projectsDir + path.sep)) {
    return null;
  }

  try {
    const buffer = await fs.readFile(fullPath);
    const validation = validateImageBuffer(buffer);
    return {
      buffer,
      contentType: validation.ok ? validation.mime : "application/octet-stream",
    };
  } catch {
    return null;
  }
}
