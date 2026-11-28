import { db } from "../database.js";
import { patientsService } from "./patients.service.js";
import { BadRequestError } from "../errors/HttpError.js";

type EncounterRow = {
  id: number;
  patient_id: number;
  started_at: string;
  chief_complaint: string;
  notes: string | null;
};

function toEncounterJson(encounter: EncounterRow) {
  return {
    id: encounter.id,
    patientId: encounter.patient_id,
    startedAt: encounter.started_at,
    chiefComplaint: encounter.chief_complaint,
    notes: encounter.notes,
  };
}

export const encountersService = {
  list(patientId: string) {
    patientsService.getById(patientId);
    const rows = db.prepare(
      `SELECT id, patient_id, started_at, chief_complaint, notes
       FROM encounters WHERE patient_id = ? ORDER BY started_at DESC, id DESC`
    ).all(patientId) as EncounterRow[];
    return rows.map(toEncounterJson);
  },

  create(patientId: string, data: any) {
    const { startedAt, chiefComplaint, notes } = data ?? {};
    const regexDataTime = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

    // Mantem a ordem das verificacoes e as mensagens da atividade A.
    if (typeof startedAt !== "string" || !regexDataTime.test(startedAt)) {
      throw new BadRequestError("O campo startedAt é obrigatório e deve estar no formato AAAA-MM-DDTHH:MM");
    }
    patientsService.getById(patientId);
    if (typeof chiefComplaint !== "string" || chiefComplaint.trim() === "") {
      throw new BadRequestError("O campo queixa principal é obrigatório");
    }

    const result = db.prepare(
      "INSERT INTO encounters (patient_id, started_at, chief_complaint, notes) VALUES (?, ?, ?, ?)"
    ).run(patientId, startedAt, chiefComplaint, notes);
    return {
      id: Number(result.lastInsertRowid),
      patientId: Number(patientId),
      startedAt,
      chiefComplaint,
      notes,
    };
  },
};
