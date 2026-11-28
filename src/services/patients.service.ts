import { db } from "../database.js";
import { ConflictError, NotFoundError } from "../errors/HttpError.js";
import type { CreatePatientInput } from "../validation/patients.schemas.js";

type PatientRow = {
  id: number;
  name: string;
  birth_date: string;
  national_id: string;
  active: number;
  photo_path: string | null;
};

function toPatientJson(patient: PatientRow) {
  return {
    id: patient.id,
    name: patient.name,
    birthDate: patient.birth_date,
    nationalId: patient.national_id,
    active: patient.active === 1,
    photoUrl: patient.photo_path,
  };
}

// SQL e regras de negocio ficam aqui; o formato da entrada e validado na rota.
export const patientsService = {
  list() {
    const rows = db.prepare(
      "SELECT id, name, birth_date, national_id, active, photo_path FROM patients ORDER BY name"
    ).all() as PatientRow[];
    return rows.map(toPatientJson);
  },

  getById(id: string) {
    const patient = db.prepare(
      "SELECT id, name, birth_date, national_id, active, photo_path FROM patients WHERE id = ?"
    ).get(id) as PatientRow | undefined;
    if (!patient) throw new NotFoundError("Paciente não encontrado");
    return toPatientJson(patient);
  },

  create(data: CreatePatientInput) {
    const { name, birthDate, nationalId } = data;
    const duplicate = db.prepare("SELECT id FROM patients WHERE national_id = ?").get(nationalId);
    if (duplicate) {
      throw new ConflictError("Já existe um paciente com este CNS.");
    }

    const result = db.prepare(
      "INSERT INTO patients (name, birth_date, national_id, active) VALUES (?, ?, ?, 1)"
    ).run(name, birthDate, nationalId);
    return {
      id: Number(result.lastInsertRowid),
      name,
      birthDate,
      nationalId,
      active: true,
      photoUrl: null,
    };
  },

  setPhoto(id: string, filename: string) {
    patientsService.getById(id);
    db.prepare("UPDATE patients SET photo_path = ? WHERE id = ?").run(`/uploads/${filename}`, id);
    return patientsService.getById(id);
  },
};
