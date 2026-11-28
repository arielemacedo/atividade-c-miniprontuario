/**
 * ============================================================
 * CAMADA DE COMUNICAÇÃO
 * ------------------------------------------------------------
 * Este é o ÚNICO arquivo do frontend autorizado a chamar `fetch`.
 *
 * Por quê? Porque no dia em que a URL mudar, o servidor exigir
 * um cabeçalho de autenticação, ou o formato do erro mudar, você
 * quer abrir UM arquivo — não caçar `fetch` espalhado em cinco.
 *
 * Ninguém aqui fora precisa saber que existe HTTP. Quem chama
 * `listPatients()` recebe uma lista de pacientes. Ponto.
 * ============================================================
 */

async function readApiResponse(response) {
  const body = await response.json();
  if (!response.ok) {
    const error = new Error(body.error?.message || `Falha na requisição (HTTP ${response.status})`);
    error.apiError = body;
    throw error;
  }
  return body;
}

export async function listPatients() {
  return readApiResponse(await fetch("/api/patients"));
}

export async function getPatient(id) {
  return readApiResponse(await fetch(`/api/patients/${id}`));
}

export async function createPatient(patient) {
  const response = await fetch("/api/patients", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patient),
  });
  return readApiResponse(response);
}

export async function getEncounters(id) {
  return readApiResponse(await fetch(`/api/patients/${id}/encounters`));
}

export async function createEncounter(patientId, encounterData) {
  const response = await fetch(`/api/patients/${patientId}/encounters`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(encounterData),
  });
  return readApiResponse(response);
}

export async function uploadPatientPhoto(patientId, file) {
  const body = new FormData();
  body.append("photo", file);
  // O navegador define Content-Type e boundary do FormData.
  const response = await fetch(`/api/patients/${patientId}/photo`, { method: "POST", body });
  return readApiResponse(response);
}
