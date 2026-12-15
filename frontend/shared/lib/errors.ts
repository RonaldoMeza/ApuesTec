import { ApiError } from "@/shared/services/api-client";

// El backend responde codigos estables; el texto que ve el usuario se define aqui.
const BY_CODE: Record<string, string> = {
  NETWORK_ERROR: "No pudimos conectar con el servidor. Revisa tu conexión.",
  INVALID_CREDENTIALS: "Correo o contraseña incorrectos.",
  USER_LOCKED: "Demasiados intentos fallidos. Intenta de nuevo en unos minutos.",
  RATE_LIMITED: "Demasiados intentos. Espera un momento.",
  INVALID_TOKEN: "Tu sesión expiró. Vuelve a iniciar sesión.",
  UNAUTHORIZED: "Debes iniciar sesión para continuar.",
  INTERNAL_ERROR: "Ocurrió un error inesperado. Intenta de nuevo.",
};

// Mensajes de dominio que el backend todavia envia en ingles.
const BY_MESSAGE: Record<string, string> = {
  "email already registered": "Este correo ya está registrado.",
  "password must have 8 to 72 characters, with letters and numbers": "La contraseña necesita de 8 a 72 caracteres, con letras y números.",
  "too close to match start time": "El partido está por empezar: ya no se aceptan predicciones.",
  "match is locked": "El partido está bloqueado.",
  "match is already finished": "El partido ya finalizó.",
  "match is cancelled": "El partido fue cancelado.",
  "match is not editable for predictions": "Este partido ya no admite predicciones.",
  "prediction is locked and cannot be edited": "Tu predicción ya está bloqueada.",
  "match not found": "No encontramos el partido.",
  "home and away teams must be different": "El equipo local y visitante deben ser distintos.",
  "home and away scores are required": "Registra ambos marcadores.",
  "match is not finished": "El partido aún no ha finalizado.",
  "team code already exists": "Ya existe un equipo con ese código.",
  "team not found": "No encontramos el equipo.",
  "you are already a member of this room": "Ya eres miembro de esta sala.",
  "you are not a member of this room": "No eres miembro de esta sala.",
  "incorrect room password": "Contraseña de la sala incorrecta.",
  "this room requires a password": "Esta sala pide contraseña.",
  "a public room must have a password": "Una sala pública necesita contraseña.",
  "invite not found": "No encontramos esa invitación.",
  "this invite has expired": "La invitación expiró.",
  "this invite has been revoked": "La invitación ya no es válida.",
  "room not found": "No encontramos la sala.",
  "room is not active": "La sala está cerrada.",
  "room is not public": "La sala no es pública.",
  "cannot update a closed room": "La sala está cerrada y no se puede editar.",
  "cannot remove yourself, use leave instead": "Usa «Salir» para abandonar la sala.",
  "only owners and moderators can create invites": "Solo el dueño o un moderador puede invitar.",
  "only the owner can close the room": "Solo el dueño puede cerrar la sala.",
  "only the owner can update the room": "Solo el dueño puede editar la sala.",
  "access denied": "No tienes permiso para hacer esto.",
  "insufficient permissions": "No tienes permiso para hacer esto.",
};

export function errorMessage(error: unknown, fallback = "Ocurrió un error. Intenta de nuevo."): string {
  if (!(error instanceof ApiError)) return fallback;
  return BY_CODE[error.code] ?? BY_MESSAGE[error.message] ?? (isSpanish(error.message) ? error.message : fallback);
}

// Salas, invitaciones y validaciones ya responden en espanol.
function isSpanish(message: string): boolean {
  return /[áéíóúñ¿¡]|\b(la|el|de|una|ya|sala|invitacion|minimo|maximo|obligatorio|valido)\b/i.test(message);
}
