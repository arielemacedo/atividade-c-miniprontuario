import type { NextFunction, Request, Response } from "express";
import { z, type ZodType } from "zod";
import { BadRequestError } from "../errors/HttpError.js";

export function validate(schema: ZodType) {
  return (request: Request, _response: Response, next: NextFunction) => {
    const result = schema.safeParse(request.body ?? {});
    if (!result.success) {
      const { fieldErrors, formErrors } = z.flattenError(result.error);
      throw new BadRequestError("Payload inválido", {
        ...fieldErrors,
        ...(formErrors.length > 0 ? { _form: formErrors } : {}),
      });
    }

    // O controller recebe somente os campos validados e normalizados.
    request.body = result.data;
    next();
  };
}
