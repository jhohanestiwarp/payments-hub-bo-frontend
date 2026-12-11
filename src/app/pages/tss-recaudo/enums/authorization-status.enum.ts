export enum AuthorizationStatus {
  /** La autorización de la referencia está en proceso */
  AUTHORIZING = 'authorizing',
  /** Falló la autorización de la referencia */
  AUTHORIZATION_FAILED = 'authorization_failed',
  /** La autorización de la referencia fue exitosa */
  AUTHORIZED = 'authorized',
  /** La referencia espera un proceso de cancelación */
  CANCELLATION_REQUESTED = 'cancellation_request',
  /** Falló el proceso de cancelación de la referencia */
  CANCELLATION_FAILED = 'cancellation_failed',
  /** La cancelación de la referencia fue exitosa */
  CANCELLED = 'cancelled',
  /** La autorización de la referencia está lista para ser notificada a Unisigma */
  PREPARED = 'prepared',
  /** La autorización de la referencia fue notificada a Unisigma */
  NOTIFIED = 'notified',
  /** La notificación de la referencia fue rechazada por Unisigma */
  REJECTED = 'rejected',
  /** La notificación de la referencia fue aceptada por Unisigma */
  ACCEPTED = 'accepted',
  /** La notificación de la referencia debe repetirse en el próximo ciclo */
  NOTIFY_AGAIN = 'notify_again',
  /** La notificación de la referencia fue rechazada por Unisigma por conflicto con notificación anterior */
  PREVIOUSLY_ACCEPTED = 'previously_accepted',
  /** La notificación de la referencia fue aceptada por Unisigma con diferencia en el monto */
  AMOUNT_ACCEPTED = 'amount_accepted',
  /** La notificación de la referencia fue aceptada por Unisigma con diferencia en el número de autorización */
  AUTH_NUMBER_ACCEPTED = 'auth_number_accepted',
  /** El monto de la referencia fue transferido a la Tesorería */
  PAID = 'paid',
}

type AuthorizationStatusSelect = {
  value: AuthorizationStatus;
  label: string;
};

export const getAuthorizationStatus = (
  statuses?: readonly AuthorizationStatus[]
): AuthorizationStatusSelect[] => {
  const statusMap: { [key in AuthorizationStatus]: string } = {
    [AuthorizationStatus.AUTHORIZING]: 'Autorizando',
    [AuthorizationStatus.AUTHORIZATION_FAILED]: 'Autorización fallida',
    [AuthorizationStatus.AUTHORIZED]: 'Autorizado',
    [AuthorizationStatus.CANCELLATION_REQUESTED]: 'Cancelación solicitada',
    [AuthorizationStatus.CANCELLATION_FAILED]: 'Cancelación fallida',
    [AuthorizationStatus.CANCELLED]: 'Cancelado',
    [AuthorizationStatus.PREPARED]: 'Preparado',
    [AuthorizationStatus.NOTIFIED]: 'Notificado',
    [AuthorizationStatus.REJECTED]: 'Rechazado',
    [AuthorizationStatus.ACCEPTED]: 'Aceptado',
    [AuthorizationStatus.NOTIFY_AGAIN]: 'Notificar nuevamente',
    [AuthorizationStatus.PREVIOUSLY_ACCEPTED]: 'Aceptado previamente',
    [AuthorizationStatus.AMOUNT_ACCEPTED]: 'Monto aceptado',
    [AuthorizationStatus.AUTH_NUMBER_ACCEPTED]: 'Número de autorización aceptado',
    [AuthorizationStatus.PAID]: 'Pagado',
  };

  const selectedStatuses = statuses ?? Object.values(AuthorizationStatus);

  return selectedStatuses.map((status) => ({
    value: status,
    label: statusMap[status],
  }));
};
