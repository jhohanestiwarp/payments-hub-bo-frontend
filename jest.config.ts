import { Config } from 'jest';

const jestConfig: Config = {
  preset: 'jest-preset-angular',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  rootDir: '.',
  moduleNameMapper: {
    '^src/(.*)$': '<rootDir>/src/$1',
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@app/(.*)$': '<rootDir>/src/app/$1',
    '^@environments/(.*)$': '<rootDir>/src/environments/$1',
  },
  testMatch: ['<rootDir>/src/**/*.spec.ts'],
  transform: {
    '^.+\\.(ts|js|html)$': [
      'jest-preset-angular',
      {
        tsconfig: '<rootDir>/tsconfig.spec.json',
        stringifyContentPathRegex: '\\.(html|svg)$',
      },
    ],
  },
  clearMocks: true,
  testTimeout: 60000,
  coverageProvider: 'v8',
  collectCoverage: true,
  coverageDirectory: '.tests',
  coverageReporters: [
    'lcov',
    'text-summary',
    ['cobertura', { file: 'Cobertura.xml' }],
    ['cobertura', { file: 'coverage.xml' }],
  ],
  collectCoverageFrom: [
    'src/app/**/*.ts',
    '!src/app/**/*.module.ts',
    '!src/app/**/*.*-routing.module.ts',
    '!src/app/**/*.routes.ts',
    '!src/app/**/*.enum.ts',
    '!src/app/**/*.interface.ts',
    '!**/*.d.ts',
    '!**/*.test.ts',
    '!**/*.spec.ts',
  ],
};

export default jestConfig;