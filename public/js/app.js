/**
 * ============================================================
 * ORQUESTRAÇÃO
 * ------------------------------------------------------------
 * Este arquivo é o maestro. Ele não guarda estado e não desenha
 * nada sozinho. Ele apenas:
 *
 *   1. liga eventos do usuário às AÇÕES do estado
 *   2. manda a tela ser redesenhada quando o estado muda
 *   3. dispara a carga inicial dos dados
 *
 * O fluxo é sempre o mesmo, e sempre em um sentido só:
 *
 *   evento  ->  ação  ->  estado  ->  render  ->  tela
 *
 * Nunca o contrário. A tela nunca é a fonte da verdade.
 * ============================================================
 */
import { listPatients, createPatient, getPatient, getEncounters, createEncounter, uploadPatientPhoto } from "./api.js";
import { subscribe, getState, setPatients, setSearchTerm, setOnlyActive, setError, setSelectedPatient, clearSelectedPatient, addEncounter} from "./state.js";
import { renderPatientList, renderCounter, renderLoading, renderError, renderPatientDetailHeader, renderEncounterList } from "./render.js";
import { clearFormError, setPhotoPreview, clearPhotoPreview, setPhotoUploading, updatePatient } from "./state.js";
import { renderFormError, renderPhotoForm } from "./render.js";
import { renderApiError } from "./errors.js";

/* --- Os elementos que existem na página. Buscamos UMA vez. --- */
const searchInput = document.querySelector("#search-input");
const onlyActiveInput = document.querySelector("#only-active-input");
const patientListElement = document.querySelector("#patient-list");
const resultCounterElement = document.querySelector("#result-counter");
const patientForm = document.getElementById("patient-form");

//elementos para controle de tela e atendimentos:
const patientsView = document.querySelector("#patients-view");
const encountersView = document.querySelector("#encounters-view");
const btnBack = document.querySelector("#btn-back");
const patientDetailHeader = document.querySelector("#patient-detail-header");
const encounterListElement = document.querySelector("#encounter-list");
const encounterForm = document.querySelector("#encounter-form");
const photoForm = document.getElementById("photo-form");
const photoInput = document.getElementById("patient-photo");

function showError(error, fallback) {
  renderApiError(error.apiError ?? { error: { message: error.message || fallback, details: null } });
}

/**
 * A ÚNICA função que desenha a tela inteira.
 * Ela é chamada toda vez que o estado muda — e apenas por isso.
 */
function renderApp(state) {
  renderFormError(state, document.getElementById("form-error"));
  // Se houver um paciente selecionado, mostramos a tela de atendimentos
  if (state.selectedPatient) {
    patientsView.classList.add("d-none");
    encountersView.classList.remove("d-none");

    renderPatientDetailHeader(state.selectedPatient, patientDetailHeader);
    renderEncounterList(state.encounters, encounterListElement);
    renderPhotoForm(state);
    return;
  }
  // Caso contrário, mostramos a lista de pacientes
  patientsView.classList.remove("d-none");
  encountersView.classList.add("d-none");

  if (state.errorMessage) {
    renderError(state.errorMessage, patientListElement);
    resultCounterElement.textContent = "";
    return;
  }

  if (state.isLoading) {
    renderLoading(patientListElement);
    resultCounterElement.textContent = "";
    return;
  }

  renderPatientList(state.visiblePatients, state.searchTerm, patientListElement);
  renderCounter(state.visiblePatients.length, state.patients.length, resultCounterElement);
}


/* --- Eventos do usuário viram AÇÕES, nunca alterações de DOM --- */
searchInput.addEventListener("input", (event) => {
  setSearchTerm(event.target.value);
});

onlyActiveInput.addEventListener("change", (event) => {
  setOnlyActive(event.target.checked);
});

if (patientForm) {
  patientForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearFormError();

    const patientData = {
      name: document.getElementById("name").value,
      birthDate: document.getElementById("birthDate").value,
      nationalId: document.getElementById("nationalId").value
    };

    try {
      await createPatient(patientData);

      patientForm.reset();

      const updatedPatients = await listPatients();
      setPatients(updatedPatients);


    } catch (error) {
      showError(error, "Falha ao cadastrar paciente.");
    }
  });
}

if (encounterForm) {
  encounterForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    clearFormError();

    const state = getState();
    if (!state.selectedPatient) return;

    const encounterData = {
      startedAt: document.querySelector("#encounter-startedAt").value,
      chiefComplaint: document.querySelector("#encounter-complaint").value,
      notes: document.querySelector("#encounter-notes").value,
    };

    try {
      // Chama api.js (nenhum fetch feito aqui!)
      const novoAtendimento = await createEncounter(state.selectedPatient.id, encounterData);

      // Limpa os campos do formulário
      encounterForm.reset();

      // Atualiza o estado. Como usamos notify(), o render.js vai redesenhar a lista na hora!
      addEncounter(novoAtendimento);

    } catch (error) {
      showError(error, "Falha ao registrar atendimento.");
    }
  });
}



/* --- Sempre que o estado mudar, a tela é redesenhada --- */
subscribe(renderApp);
/* Clique no botão "Ver Atendimentos" via delegação de eventos */
patientListElement.addEventListener("click", async (event) => {
  const target = event.target.closest(".btn-detalhes");
  if (!target) return;

  const patientId = target.dataset.id;

  try {
    // Busca os dados do paciente e seus atendimentos via api.js
    const [patient, encounters] = await Promise.all([
      getPatient(patientId),
      getEncounters(patientId),
    ]);

    photoForm.reset();
    setSelectedPatient(patient, encounters);

  } catch (error) {
    showError(error, "Falha ao abrir atendimentos.");
    return;
  }
});

/* Clique no botão "Voltar" */
btnBack.addEventListener("click", () => {
  photoForm.reset();
  clearSelectedPatient();
});

photoInput.addEventListener("change", () => {
  const file = photoInput.files[0];
  clearFormError();
  setPhotoPreview(file ?? null, file ? URL.createObjectURL(file) : null);
});

document.getElementById("photo-cancel").addEventListener("click", () => {
  photoForm.reset();
  clearFormError();
  clearPhotoPreview();
});

photoForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const state = getState();
  if (!state.selectedPatient || !state.photoFile || state.isUploadingPhoto) return;
  clearFormError();
  setPhotoUploading(true);
  try {
    const updated = await uploadPatientPhoto(state.selectedPatient.id, state.photoFile);
    updatePatient(updated);
    photoForm.reset();
    clearPhotoPreview();
  } catch (error) {
    showError(error, "Falha ao enviar foto.");
  } finally {
    setPhotoUploading(false);
  }
});

/* --- Carga inicial --- */
async function start() {
  renderApp(getState());

  try {
    const patients = await listPatients();
    setPatients(patients);
  } catch (error) {
    setError(error.message);
  }
}

start();
