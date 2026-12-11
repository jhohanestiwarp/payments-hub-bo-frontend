const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);
const PREFIX = 'ANGULAR_';
const DIVIDER = '_';
const MULTILEVEL_DIVIDER = '__';
const OUTPUT_DIR = '/usr/share/nginx/html/assets/config';
const variables = {};
const BOOLEAN_VALUE_KEYWORDS = {
  yes: true,
  no: false,
  enabled: true,
  disabled: false,
  true: true,
  false: false,
  on: true,
  off: false,
};

async function main() {
  console.log('[Node Script]: Setting environment variables');
  const envVars = (await execAsync('printenv')).stdout.split('\n');

  for (const env of envVars) {
    if (!env) continue;
    const eqIndex = env.indexOf('=');
    if (eqIndex === -1) continue;
    const key = env.slice(0, eqIndex);
    const val = env.slice(eqIndex + 1);
    if (key && key.startsWith(PREFIX)) {
      assignValue(variables, key, val);
    }
  }

  fs.writeFileSync(`${path.resolve(OUTPUT_DIR)}/config.json`, `${JSON.stringify(variables, null, 2)}\n`);

  console.log('[Node Script]: Config file was created');
}

function assignValue(variables, key = '', value) {
  const convertedValue = convertValue(value);

  // Partes separadas por "__"
  const parts = key.split(MULTILEVEL_DIVIDER);
  // La primera parte aún tiene el prefijo ANGULAR_
  const rootKey = convertToCamelCase(parts.shift()); // "ANGULAR_SSO" -> "sso"

  // Caso simple: sin "__"
  if (parts.length === 0) {
    variables[rootKey] = convertedValue;
    return variables;
  }

  // Construcción para N niveles
  if (!variables[rootKey] || typeof variables[rootKey] !== 'object') {
    variables[rootKey] = {};
  }

  let cursor = variables[rootKey];
  parts.forEach((segment, idx) => {
    const segKey = snakeToCamel(segment);
    const isLast = idx === parts.length - 1;
    if (isLast) {
      cursor[segKey] = convertedValue;
    } else {
      cursor[segKey] = cursor[segKey] && typeof cursor[segKey] === 'object' ? cursor[segKey] : {};
      cursor = cursor[segKey];
    }
  });

  return variables;
}

function convertToCamelCase(param = '') {
  const firstSeparatorIndex = param.indexOf(PREFIX) + PREFIX.length;
  const name = param.slice(firstSeparatorIndex);
  return snakeToCamel(name);
}

function convertValue(value = '') {
  const trimmed = String(value)
    .trim()
    .replace(/^"(.*)"$/, '$1')
    .replace(/^'(.*)'$/, '$1');
  const booleanValue = BOOLEAN_VALUE_KEYWORDS[trimmed.toLowerCase()];
  return typeof booleanValue === 'undefined' ? trimmed : booleanValue;
}

function snakeToCamel(str = '') {
  const [first, ...rest] = str.toLowerCase().split(DIVIDER);
  return first + rest.map((s) => (s ? s[0].toUpperCase() + s.slice(1) : '')).join('');
}

// Ejecutar en forma sincronica la carga de variables
(async () => {
  await main();
})();
