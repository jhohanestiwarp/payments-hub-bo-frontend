export interface ProblemDetails {
  title: string;
  detail: string;
  errors?: Record<string, string[]>;
}

export function parseApiError(error: any): ProblemDetails {
  if (!error || typeof error !== 'object') {
    return {
      title: 'Error desconocido',
      detail: 'Ocurri\u00F3 un error inesperado.',
      errors: {}
    };
  }

  return {
    title: error.title || 'Error',
    detail: error.detail || 'Ocurri\u00F3 un error.',
    errors: error.errors || {}
  };
}