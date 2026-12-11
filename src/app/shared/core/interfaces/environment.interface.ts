export interface IEnvironment {
  api: string;
  tssRecaudoApi: string;
  timeout: string;
  refillMaxAmount: number;
  regexEmail: string;
  regexUrl: string;
  logLevels: string;
  noEncrypt: boolean;
  tweetnacl: {
    publicKey: string;
    privateKey: string;
  };
  sso: {
    issuer: string;
    redirectUri: string;
    clientId: string;
    responseType: string;
    scope: string;
    requireHttps: boolean;
    showDebugInformation: boolean;
    disableAtHashCheck: boolean;
    refreshInterval: string;
  };
}
