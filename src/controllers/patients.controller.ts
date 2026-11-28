import type { NextFunction, Request, Response } from "express";
import { unlink } from "node:fs/promises";
import { patientsService } from "../services/patients.service.js";
import { UnprocessableEntityError } from "../errors/HttpError.js";

export const patientsController = {
  list(_request: Request, response: Response) {
    response.status(200).json(patientsService.list());
  },

  getById(request: Request, response: Response) {
    const patient = patientsService.getById(request.params.id as string);
    response.status(200).json(patient);
  },

  create(request: Request, response: Response) {
    const patient = patientsService.create(request.body);
    response.status(201).json(patient);
  },

  ensureExists(request: Request, _response: Response, next: NextFunction) {
    patientsService.getById(request.params.id as string);
    next();
  },

  async uploadPhoto(request: Request, response: Response) {
    const file = request.file;
    if (!file) throw new UnprocessableEntityError("Nenhum arquivo de foto foi enviado.");
    try {
      const patient = patientsService.setPhoto(request.params.id as string, file.filename);
      response.status(200).json(patient);
    } catch (error) {
      await unlink(file.path);
      throw error;
    }
  },
};
