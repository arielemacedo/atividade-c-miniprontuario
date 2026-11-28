import { Router } from "express";
import { encountersController } from "../controllers/encounters.controller.js";

// Recebe o :id do paciente definido no caminho de montagem em server.ts.
export const encountersRouter = Router({ mergeParams: true });

encountersRouter.get("/", encountersController.list);
encountersRouter.post("/", encountersController.create);
