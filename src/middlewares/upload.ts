import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { open, unlink } from "node:fs/promises";
import type { NextFunction, Request, Response } from "express";
import multer from "multer";
import { PayloadTooLargeError, UnprocessableEntityError } from "../errors/HttpError.js";

mkdirSync("uploads", { recursive: true });
const MAX_PHOTO_SIZE = 2 * 1024 * 1024;

const storage = multer.diskStorage({
  destination: (_request, _file, callback) => callback(null, "uploads/"),
  filename: (_request, file, callback) => {
    // Nome e extensao definidos pelo servidor, sem usar o nome original.
    const extension = file.mimetype === "image/png" ? ".png" : ".jpg";
    callback(null, `${randomUUID()}${extension}`);
  },
});

export const uploadPhoto = multer({
  storage,
  // O parser dispara ao atingir o limite: +1 permite aceitar exatamente 2 MB.
  limits: { fileSize: MAX_PHOTO_SIZE + 1, files: 1 },
  fileFilter: (_request, file, callback) => {
    if (!["image/jpeg", "image/png"].includes(file.mimetype)) {
      callback(new UnprocessableEntityError("A foto deve ser JPEG ou PNG."));
      return;
    }
    callback(null, true);
  },
});

export async function validatePhotoContent(request: Request, _response: Response, next: NextFunction) {
  const file = request.file;
  if (!file) throw new UnprocessableEntityError("Nenhum arquivo de foto foi enviado.");

  try {
    if (file.size > MAX_PHOTO_SIZE) throw new PayloadTooLargeError("A foto deve ter no máximo 2 MB.");
    // O MIME e declarado pelo cliente; a assinatura tambem precisa corresponder.
    const handle = await open(file.path, "r");
    const header = Buffer.alloc(8);
    let bytesRead: number;
    try {
      ({ bytesRead } = await handle.read(header, 0, header.length, 0));
    } finally {
      await handle.close();
    }
    const png = bytesRead === 8 && header.equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    const jpeg = bytesRead >= 3 && header[0] === 255 && header[1] === 216 && header[2] === 255;
    if (!(file.mimetype === "image/png" ? png : jpeg)) {
      throw new UnprocessableEntityError("O conteúdo do arquivo não corresponde a uma foto JPEG ou PNG.");
    }
  } catch (error) {
    await unlink(file.path);
    throw error;
  }
  next();
}
