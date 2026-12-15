/** Cada validador devuelve el mensaje de error o null. Reflejan las reglas del backend. */
export type Validator<V> = (value: string, values: V) => string | null;

export const validators = {
  required: (label: string) => (value: string) => (value.trim() ? null : `${label} es obligatorio`),

  email: (value: string) => {
    if (!value.trim()) return "Escribe tu correo";
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ? null : "Escribe un correo válido";
  },

  password: (value: string) => {
    if (value.length < 8) return "Mínimo 8 caracteres";
    if (value.length > 72) return "Máximo 72 caracteres";
    return /\p{L}/u.test(value) && /\p{N}/u.test(value) ? null : "Debe incluir letras y números";
  },

  length: (label: string, min: number, max: number) => (value: string) => {
    const size = value.trim().length;
    if (size < min) return `${label}: mínimo ${min} caracteres`;
    return size > max ? `${label}: máximo ${max} caracteres` : null;
  },

  maxLength: (max: number) => (value: string) => (value.trim().length > max ? `Máximo ${max} caracteres` : null),

  teamCode: (value: string) => (/^[a-zA-Z]{2,10}$/.test(value.trim()) ? null : "De 2 a 10 letras, sin espacios"),

  optionalUrl: (value: string) => {
    if (!value.trim()) return null;
    return /^https?:\/\/[^\s]+\.[^\s]+$/.test(value.trim()) ? null : "Escribe una URL que empiece con http:// o https://";
  },
};
