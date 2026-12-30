import { writeFile, mkdir } from "fs/promises";
import path from "path";

// Saves the PDF and returns its URL.
export async function saveDocument(file: File) {
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const uploadsDir = path.join(process.cwd(), "public", "uploads");

  await mkdir(uploadsDir, { recursive: true });

  const fileName = `${Date.now()}-${file.name.replace(
    /[^a-zA-Z0-9.-]/g,
    "_",
  )}`;

  const filePath = path.join(uploadsDir, fileName);

  await writeFile(filePath, buffer);

  const documentsUrl = `/uploads/${fileName}`;

  return documentsUrl;
}
