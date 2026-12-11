
export const ApiRoutes = {
  user: {
    permissions: 'api/auth/permissions',
  },
  billers: {
    base: 'api/billers',
  },
  categories: {
    base: 'api/categories',
  },
  conciliations: {
    base: 'api/conciliations',
    report: 'api/conciliations/report',
  },
  payments: {
    base: 'api/payments',
  },
  paymentLogs: {
    base: 'api/payment-logs',
  },
  providers: {
    base: 'api/providers',
  },
  billerToProviders: {
    base: 'api/biller-to-providers',
  },
  tssRecaudo: {
    authorizations: { base: 'api/v1/authorizations' },
    authorizationsLogs: { base: 'api/v1/authorization-logs' }
  }
};
