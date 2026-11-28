import { db } from "../database.js";

type PatientRow = {
  id: number;
  name: string;
  birth_date: string;
  national_id: string;
  active: number;
};

function toPatientJson(patient: PatientRow) {
  return {
    id: patient.id,
    name: patient.name,
    birthDate: patient.birth_date,
    nationalId: patient.national_id,
    active: patient.active === 1,
  };
}

type CreatePatientResult =
  | { success: true; patient: ReturnType<typeof toPatientJson> }
  | { success: false; reason: "invalid_input" | "conflict"; message: string };

function isValidBirthDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// SQL, validacao e regras de paciente ficam aqui, sem req ou res.
export const patientsService = {
  list() {
    const rows = db.prepare(
      "SELECT id, name, birth_date, national_id, active FROM patients ORDER BY name"
    ).all() as PatientRow[];
    return rows.map(toPatientJson);
  },

  getById(id: string) {
    const patient = db.prepare(
      "SELECT id, name, birth_date, national_id, active FROM patients WHERE id = ?"
    ).get(id) as PatientRow | undefined;
    return patient ? toPatientJson(patient) : null;
  },

  create(data: any): CreatePatientResult {
    const { name, birthDate, nationalId } = data ?? {};
    if (typeof name !== "string" || name.trim() === "") {
      return { success: false, reason: "invalid_input", message: "O campo nome é obrigatório" };
    }
    if (!isValidBirthDate(birthDate)) {
      return { success: false, reason: "invalid_input", message: "O campo data de nascimento deve ser uma data válida no formato AAAA-MM-DD" };
    }
    if (typeof nationalId !== "string" || nationalId.trim() === "") {
      return { success: false, reason: "invalid_input", message: "O campo nationalId é obrigatório" };
    }

    const normalizedName = name.trim();
    const normalizedNationalId = nationalId.trim();
    const duplicate = db.prepare("SELECT id FROM patients WHERE national_id = ?").get(normalizedNationalId);
    if (duplicate) {
      return { success: false, reason: "conflict", message: "Já existe um paciente com este CNS." };
    }

    const result = db.prepare(
      "INSERT INTO patients (name, birth_date, national_id, active) VALUES (?, ?, ?, 1)"
    ).run(normalizedName, birthDate, normalizedNationalId);
    return {
      success: true,
      patient: {
        id: Number(result.lastInsertRowid),
        name: normalizedName,
        birthDate,
        nationalId: normalizedNationalId,
        active: true,
      },
    };
  },
};
