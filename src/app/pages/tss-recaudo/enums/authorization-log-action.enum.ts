export enum AuthorizationLogAction {
  /** Proceso de consulta de balance de una referencia antes de la autorización */
  BALANCE = 'Consulta de balance',
  /** Proceso de autorización de una referencia */
  TSS_AUTHORIZATION = 'Autorización por TSS',
  /** Proceso de agrupación de autorizaciones en un lote */
  BATCH_CREATION = 'Creación del lote',
  /** Proceso de preparación de un lote para notificación manual */
  BATCH_PREPARATION = 'Preparación del lote',
  /** Proceso de notificación automática a Unisigma */
  UNISIGMA_NOTIFICATION = 'Notificación a Unisigma',
  /** Proceso de verificación del estado del lote en Unisigma */
  UNISIGMA_STATUS_CHECK = 'Verificación de estado',
  /** Registro del rechazo de la notificación por Unisigma */
  UNISIGMA_REJECTION = 'Rechazo de Unisigma',
  /** Registro de la aceptación de la notificación por Unisigma */
  UNISIGMA_ACCEPTANCE = 'Aceptación de Unisigma',
  /** Registro del marcado de la autorización como pendiente de renotificación */
  AWAITING_RENOTIFICATION = 'Esperando renotificación',
  /** Registro del marcado de la autorización como pendiente de cancelación */
  CANCELLATION_REQUEST = 'Solicitud de cancelación',
  /** Proceso de cancelación de la autorización */
  CANCELLATION = 'Cancelación de autorización',
}