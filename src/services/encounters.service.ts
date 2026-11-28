import { db } from "../database.js";
import { patientsService } from "./patients.service.js";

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

type CreateEncounterResult =
  | { success: true; encounter: { id: number; patientId: number; startedAt: string; chiefComplaint: string; notes?: string } }
  | { success: false; reason: "invalid_input" | "not_found"; message: string };

export const encountersService = {
  list(patientId: string) {
    if (!patientsService.getById(patientId)) return null;
    const rows = db.prepare(
      `SELECT id, patient_id, started_at, chief_complaint, notes
       FROM encounters WHERE patient_id = ? ORDER BY started_at DESC, id DESC`
    ).all(patientId) as EncounterRow[];
    return rows.map(toEncounterJson);
  },

  create(patientId: string, data: any): CreateEncounterResult {
    const { startedAt, chiefComplaint, notes } = data;
    const regexDataTime = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

    // Mantem a ordem das verificacoes e as mensagens da atividade A.
    if (!startedAt || !regexDataTime.test(startedAt)) {
      return { success: false, reason: "invalid_input", message: "O campo startedAt é obrigatório e deve estar no formato AAAA-MM-DDTHH:MM" };
    }
    if (!patientsService.getById(patientId)) {
      return { success: false, reason: "not_found", message: "Paciente não encontrado" };
    }
    if (!chiefComplaint || chiefComplaint.trim() === "") {
      return { success: false, reason: "invalid_input", message: "O campo queixa principal é obrigatório" };
    }

    const result = db.prepare(
      "INSERT INTO encounters (patient_id, started_at, chief_complaint, notes) VALUES (?, ?, ?, ?)"
    ).run(patientId, startedAt, chiefComplaint, notes);
    return {
      success: true,
      encounter: {
        id: Number(result.lastInsertRowid),
        patientId: Number(patientId),
        startedAt,
        chiefComplaint,
        notes,
      },
    };
  },
};
