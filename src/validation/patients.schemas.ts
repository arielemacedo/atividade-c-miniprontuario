import { z } from "zod";

export const createPatientSchema = z.object({
  name: z.string({ error: "O campo nome deve ser um texto" })
    .trim()
    .min(1, "O campo nome é obrigatório")
    .max(120, "O nome deve ter no máximo 120 caracteres"),
  birthDate: z.iso.date({ error: "A data de nascimento deve ser válida e estar no formato AAAA-MM-DD" }),
  nationalId: z.string({ error: "O campo CNS deve ser um texto" })
    .trim()
    .min(1, "O campo CNS é obrigatório"),
});

export type CreatePatientInput = z.infer<typeof createPatientSchema>;
