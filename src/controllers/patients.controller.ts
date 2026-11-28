import type { Request, Response } from "express";
import { patientsService } from "../services/patients.service.js";

// O controller traduz os resultados do Service em respostas HTTP.
export const patientsController = {
  list(_request: Request, response: Response) {
    try {
      response.status(200).json(patientsService.list());
    } catch (error) {
      response.status(500).json({ error: error instanceof Error ? error.message : String(error) });
    }
  },

  getById(request: Request, response: Response) {
    try {
      const patient = patientsService.getById(request.params.id as string);
      if (!patient) {
        response.status(404).json({ error: "Paciente não encontrado" });
        return;
      }
      response.status(200).json(patient);
    } catch (error) {
      response.status(404).json({ error: error instanceof Error ? error.message : String(error) });
    }
  },

  create(request: Request, response: Response) {
    try {
      const result = patientsService.create(request.body);
      if (!result.success) {
        response.status(result.reason === "conflict" ? 409 : 400).json({ error: result.message });
        return;
      }
      response.status(201).json(result.patient);
    } catch (error) {
      response.status(400).json({ error: error instanceof Error ? error.message : String(error) });
    }
  },
};
