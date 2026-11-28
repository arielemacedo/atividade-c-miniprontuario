import type { NextFunction, Request, Response } from "express";
import multer from "multer";
import { BadRequestError, HttpError, PayloadTooLargeError, UnprocessableEntityError } from "../errors/HttpError.js";

// Os quatro parametros permitem que o Express reconheca o middleware de erro.
export function errorHandler(error: unknown, _request: Request, response: Response, next: NextFunction) {
  if (response.headersSent) {
    next(error);
    return;
  }

  if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
    error = new PayloadTooLargeError("A foto deve ter no máximo 2 MB.");
  } else if (error instanceof multer.MulterError) {
    error = new UnprocessableEntityError("Envie uma única foto no campo 'photo'.");
  } else if (error instanceof SyntaxError && "type" in error && error.type === "entity.parse.failed") {
    error = new BadRequestError("JSON malformado.");
  } else if (error instanceof Error && "type" in error && error.type === "entity.too.large") {
    error = new PayloadTooLargeError("Corpo da requisição excede o tamanho permitido.");
  }

  if (error instanceof HttpError) {
    response.status(error.statusCode).json({
      error: { message: error.message, statusCode: error.statusCode, details: error.details ?? null },
    });
    return;
  }

  // Detalhes internos ficam somente no servidor, nunca na resposta ao cliente.
  console.error(error);
  response.status(500).json({
    error: { message: "Erro interno", statusCode: 500, details: null },
  });
}
