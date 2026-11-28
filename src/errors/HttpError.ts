export class HttpError extends Error {
  constructor(public statusCode: number, message: string, public details?: unknown) {
    super(message);
  }
}

export class BadRequestError extends HttpError {
  constructor(message = "Requisição inválida", details?: unknown) {
    super(400, message, details);
  }
}

export class NotFoundError extends HttpError {
  constructor(message = "Recurso não encontrado") {
    super(404, message);
  }
}

export class ConflictError extends HttpError {
  constructor(message = "Conflito com o estado atual do recurso") {
    super(409, message);
  }
}

export class UnprocessableEntityError extends HttpError {
  constructor(message = "Não foi possível processar a entidade", details?: unknown) {
    super(422, message, details);
  }
}

export class PayloadTooLargeError extends HttpError {
  constructor(message = "Arquivo excede o tamanho permitido") {
    super(413, message);
  }
}
