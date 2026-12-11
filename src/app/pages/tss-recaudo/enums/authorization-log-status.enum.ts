export enum AuthorizationLogStatus {
  /** El proceso está en curso */
  PROCESSING = 'processing',
  /** El proceso completó exitosamente */
  COMPLETED = 'completed',
  /** El proceso falló */
  FAILED = 'failed',
}


export const getAuthorizationLogStatus = (
  status: AuthorizationLogStatus
): string => {
  switch (status) {
    case AuthorizationLogStatus.PROCESSING:
      return 'En proceso';
    case AuthorizationLogStatus.COMPLETED:
      return 'Completado';
    case AuthorizationLogStatus.FAILED:
      return 'Fallido';
    default:
      return 'Desconocido';
  }
};