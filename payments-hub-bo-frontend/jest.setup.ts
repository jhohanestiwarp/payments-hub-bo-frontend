
import { setupZoneTestEnv } from 'jest-preset-angular/setup-env/zone';
setupZoneTestEnv();

// Jest setup file for environment variables
process.env['ANGULAR_API'] = 'http://api.example.com';
process.env['ANGULAR_LOG_LEVELS']="debug,info,error,warn"
process.env['ANGULAR_NO_ENCRYPT']="true"
process.env['ANGULAR_REFILL_MAX_AMOUNT']="10000"
process.env['ANGULAR_SSO__DISABLE_AT_HASH_CHECK'] = 'true';
process.env['ANGULAR_SSO__REDIRECT_URI'] = '';
process.env['ANGULAR_SSO__SHOW_DEBUG_INFORMATION'] = 'false';
process.env['ANGULAR_SSO__REFRESH_INTERVAL'] = '28000';
process.env['ANGULAR_SSO__SCOPE'] = 'openid profile email';
process.env['ANGULAR_SSO__CLIENT_ID'] = 'appclientid';
process.env['ANGULAR_SSO__ISSUER'] = 'https://sso.dev/auth/realms/xyz';
process.env['ANGULAR_SSO__REQUIRE_HTTPS'] = 'false';
process.env['ANGULAR_SSO__RESPONSE_TYPE'] = 'code';
process.env['ANGULAR_TIMEOUT'] = '15000';
process.env['ANGULAR_TWEETNACL__PRIVATE_KEY'] = 'yry2Rm635+v6PXbm6m2f7vJbYolgB3osQDH8QbE0KC0=';
process.env['ANGULAR_TWEETNACL__PUBLIC_KEY'] = 'vw0fev5VuhkrrjQLnuZUJ7ihtqEdj1rkiTgmwxD1JSY=';
