// jest.mock('@angular/common/http', () => ({
//   HttpClient: jest.fn().mockImplementation(() => ({
//     get: jest.fn(),
//     post: jest.fn(),
//     put: jest.fn(),
//     delete: jest.fn(),
//     request: jest.fn(),
//     head: jest.fn(),
//     patch: jest.fn(),
//     options: jest.fn(),
//   })),
//   HttpHeaders: jest.fn().mockImplementation(() => ({
//     append: jest.fn(),
//     set: jest.fn(),
//     get: jest.fn(),
//     has: jest.fn(),
//     keys: jest.fn(),
//     delete: jest.fn(),
//   })),
// }));
// jest.mock('angular-oauth2-oidc', () => ({
//   OAuthService: jest.fn().mockImplementation(() => ({
//     hasValidAccessToken: jest.fn(),
//     getAccessToken: jest.fn(),
//     initLoginFlow: jest.fn(),
//     logOut: jest.fn(),
//     loadUserProfile: jest.fn(),
//     setupAutomaticSilentRefresh: jest.fn(),
//     tryLogin: jest.fn(),
//     events: { subscribe: jest.fn() },
//   })),
// }));
// jest.mock('ng-zorro-antd/message', () => ({
//   NzMessageService: jest.fn().mockImplementation(() => ({
//     success: jest.fn(),
//     error: jest.fn(),
//     info: jest.fn(),
//     warning: jest.fn(),
//     loading: jest.fn(),
//     create: jest.fn(),
//     remove: jest.fn(),
//   })),
// }));
// jest.mock('@angular/animations', () => ({
//   animate: jest.fn(),
//   state: jest.fn(),
//   style: jest.fn(),
//   transition: jest.fn(),
//   trigger: jest.fn(),
// }));
// jest.mock('@angular/forms', () => {
//   class ValidatorsMock {
//     static required = jest.fn();
//     // agrega aquí otros métodos estáticos si los necesitas
//   }
//   return {
//     FormBuilder: jest.fn().mockImplementation(() => ({
//       group: jest.fn(() => ({
//         setValue: jest.fn(),
//         reset: jest.fn(),
//         get: jest.fn(),
//         value: {},
//         invalid: false,
//       })),
//     })),
//     FormGroup: jest.fn(),
//     Validators: ValidatorsMock,
//   };
// });
// jest.mock('@angular/core', () => ({
//   Injectable: () => () => {},
//   Component: () => () => {},
// }));

