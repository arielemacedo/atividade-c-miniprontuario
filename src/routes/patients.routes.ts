import { Router } from "express";
import { patientsController } from "../controllers/patients.controller.js";
import { validate } from "../middlewares/validate.js";
import { createPatientSchema } from "../validation/patients.schemas.js";
import { uploadPhoto, validatePhotoContent } from "../middlewares/upload.js";

export const patientsRouter = Router();

patientsRouter.get("/", patientsController.list);
patientsRouter.get("/:id", patientsController.getById);
patientsRouter.post("/", validate(createPatientSchema), patientsController.create);
patientsRouter.post("/:id/photo", patientsController.ensureExists, uploadPhoto.single("photo"), validatePhotoContent, patientsController.uploadPhoto);
