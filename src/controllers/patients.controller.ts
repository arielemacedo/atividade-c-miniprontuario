import type { Request, Response } from "express";
import { patientsService } from "../services/patients.service.js";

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
};
