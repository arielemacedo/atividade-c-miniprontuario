import type { Request, Response } from "express";
import { encountersService } from "../services/encounters.service.js";

export const encountersController = {
  list(request: Request, response: Response) {
    const encounters = encountersService.list(request.params.id as string);
    if (!encounters) {
      response.status(404).json({ error: "Paciente não encontrado" });
      return;
    }
    response.json(encounters);
  },

  create(request: Request, response: Response) {
    try {
      const result = encountersService.create(request.params.id as string, request.body);
      if (!result.success) {
        response.status(result.reason === "not_found" ? 404 : 400).json({ error: result.message });
        return;
      }
      response.status(201).json(result.encounter);
    } catch (error) {
      response.status(400).json({ error: error instanceof Error ? error.message : String(error) });
    }
  },
};
