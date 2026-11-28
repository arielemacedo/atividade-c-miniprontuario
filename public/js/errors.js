import { setFormError } from "./state.js";

// O mesmo contrato de erro e utilizado pelo cadastro e pelo envio de fotos.
export function renderApiError(body) {
  const { message, details } = body.error;
  setFormError(message, details ?? {});
}
