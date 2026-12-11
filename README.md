# Angular Template

Este es el proyecto base de clientes web angular. El objetivo de esta documentacion es proveer de detalle de las bases y los lineamientos para que puedan ser seguidos en los futuros desarrollos.

Para conocer mas sobre las implementaciones ya realizadas y otros detalles de desarrollo, ver la [Guia de Desarrollo](#guia)

## Tabla de contenido

A continuacion describiremos los puntos que serán explicados en este documento.

- [Tabla de contenido](#tabla-de-contenido)
- [Requisitos](#requisitos)
- [Uso del template Angular](#uso-del-template-angular)
- [Estructura del proyecto](#estructura-del-proyecto)
  - [Descripción de las rutas](#descripción-de-las-rutas)
- [Documentación](#documentación)
  - [Seguridad](#seguridad)
    - [Autenticación](#autenticación)
    - [Autorización](#autorización)
    - [Validación de permisos](#validación-de-permisos)
  - [Añadir nueva vista](#añadir-nueva-vista)
    - [Crear vista](#crear-vista)
    - [Agregar al sidebar](#agregar-al-sidebar)
    - [Agregar al enrutamiento principal](#agregar-al-enrutamiento-principal)
- [Copyright y licencia](#copyright-y-licencia)
- [Configuración docker](#configuración-docker)

#### Requisitos

Antes de comenzar, asegúrese de que su entorno de desarrollo incluya `Node.js®` y un administrador de paquetes`npm`.

Angular 12 requiere la versión 14.13 o posterior de `Node.js`.

- Para verificar su versión, ejecute `node -v` en una ventana de terminal/consola.
- Para obtener `Node.js`, vaya a [nodejs.org](https://nodejs.org/).

###### Angular CLI

Instale la CLI de Angular globalmente usando una ventana de terminal/consola.

```bash
npm install -g @ angular/cli
```

## Uso del template Angular

El proyecto hace uso del template Admin Core UI Angular. Para más información vease el [documento readme del template](TEMPLATE_README.md)

## Estructura del proyecto

Dentro del proyecto esta establecido un patron del uso de cada directorio, a continuación podra ver en detalle la funcion de cada carpeta.

```
angular-app/
├── e2e/
├── src/
│   ├── app/
│   │    ├── layout/
│   │    ├── pages/
│   │    ├── routes/
|   |    |     ├── base-layout.routes.ts
|   |    |     ├── full-layout.routes.ts
│   │    ├── shared/
|   |    |     ├── auth/
|   |    |     ├── configs/
|   |    |     ├── core
|   |    |     ├── helpers
|   |    |     ├── models
|   |    |     ├── resolvers
|   |    |     ├── services
|   |    |     ├── utils/
|   |    |     ├── shared.module.ts
│   │    ├── app-routing.module.ts
│   │    ├── app.component.html
│   │    ├── app.component.spec.ts
│   │    ├── app.component.ts
│   │    ├── app.module.ts
│   ├── assets/
|   |      ├── config/
|   |      |     ├── config.json
|   |      |     ├── dev.json
|   |      ├── fonts/
|   |      ├── images/
|   |      |     ├── icons/
|   |      |     ├── logo/
|   |      |     ├── others/
|   |      ├── scss/
│   ├── environments/
│   ├── index.html
│   └── ...
├── .angular.json
├── ...
├── .Dockerfile
├── .azure-pipelines.yml
├── ...
├── package.json
└── ...
```

### Seguridad

La seguridad del portal esta implementada usando [keycloak](https://www.keycloak.org/) como proveedor.

##### Autenticación

Para autentica el usuario es usado el estandar de OAuth brindado por keycloak. Es utilizada la libreria [angular-oauth2-oidc](https://www.npmjs.com/package/angular-oauth2-oidc) e implementada dentro del **shared/auth**.

El proceso de autenticación sigue estos pasos:

0. Se ingresa al portal.
1. Se verifica si el token existe (auth.config.module.ts).
2. Si no existe se redirige a la pagina de autorización de keycloak.
3. Luego de hacer el login exitoso se recibe el token via parametro en la url (auth-config.service.ts).
4. Se almacenan los datos del usuario en sessionStorage y en el store (Auth Store).
5. Se inicia la subscripción de los nuevos token.

##### Autorización

El proceso de autorización inicia luego de autenticar el usuario. Se solicitan los permisos a el _micro-sso_ y mientras tanto se muestra la pantalla de cargar el perfil. Este proceso inicia en el contructor de AuthUserService (auth-user-service.ts:37).

Los permisos son mapeados para adaptarlos a modelo usado en el portal.El schema o IUserAuthPermissions _(environments/user-auth-state)_ es la interfaz usada para validacion de permisos.

Un ejemplo de esta seria:

```typescript
const schema = {
  MODULE: {
    FEATURE: ['READ', 'CREATE'],
    //...
  },
};
```

##### Validación de permisos

Para validar un permiso dentro de un componente, simplemente se debe incluir el modulo **AuthModule** e injectar el servicio **AuthUserService**. Se hace de la manera siguiente:

'example'.component.ts

```typescript
export class ExampleComponent implements OnInit {
  constructor(public authUserService: AuthUserService) {}

  ngOnInit() {
    this.permission = this.authUserService.permission.get('NEGOCIO', 'INDICADORES');
  }
}
```

'example'.component.html

```html
<div>
  <button *ngIf="permission.CREATE">Crear</button>
</div>
```

De esta manera, logramos que el boton "Crear" solo sea renderizado **SOLO SI** el usuario tiene el permiso de **CREATE** dentro del recurso _INDICADORES_ del modulo de _NEGOCIO_.

### Añadir nueva vista

Mostraremos cual es el proceso correcto de crear una vista dentro del portal.

Dentro de /pages solo deben existir carpetas que representen un "Modulo Visual de la aplicación". El modulo visual no es más que una abstracción del tipo de dato que se manejara en ese conjunto de vistas. Un ejemplo del patron que debe seguirse es el siguiente:

```
pages/
├── client/
│     ├──consult-client/
│     ├──client-details/
│     └── ...
├── business/
├── risk/
│     ├──rules/
│     │     ├──rules-list/
│     │     ├──rules-details/
│     │     └── ...
└── ...

```

Este patron se usa para encapsular las vistas de acuerdo al modulo con el cual interactuan. al final solo se debe importar un archivo _.module.ts_ de cada carpeta dentro del primer nivel de views. (en este ejemplo solo serian "client.module.ts", "business.module.ts", "risk.module.ts")

#### Agregar al sidebar

Debemos dirigirnos a el archivo **\_src\app\shared\configs\apap-side-nav-routes.config.ts**, y dentro de la lista **ROUTES**, Agregamos el nuevo nav item. Ejemplo:

```typescript
export const ROUTES: SideNavInterface[] = [
  {
    link: 'example',
    label: 'Example',
    iconType: 'nzIcon',
    iconTheme: 'outline',
    tooltip: '',
    icon: 'layout',
    active: true,
    level: 1,
    submenu: [
      {
        link: 'example/component',
        label: 'Component',
        iconType: 'nzIcon',
        iconTheme: 'outline',
        tooltip: '',
        active: true,
        level: 2,
        icon: 'table',
        submenu: [],
      },
      {
        link: 'components/inputs',
        label: 'Inputs',
        iconType: 'nzIcon',
        iconTheme: 'outline',
        tooltip: '',
        active: true,
        level: 2,
        icon: 'table',
        submenu: [],
      },
      {
        link: 'components/modals',
        label: 'modals',
        iconType: 'nzIcon',
        iconTheme: 'outline',
        tooltip: '',
        active: true,
        level: 2,
        icon: 'table',
        submenu: [],
      },
    ],
  },
];
```

#### Agregar al enrutamiento principal

El enrutamiento principal consta de dos tipos, Full y Base layout, el base es el layout Fullscreen donde se agregaran rutas como 'pages errors', entre otros, a diferencia de full layout que contiene los componentes comunes digase header footer sidenav y el contenido se mostrara dentro de esa estructura.

Estos archivos de rutas estan ubicados en la carpeta **\_src\app\routes** y dentro los distintos archivos **base-layout.routes.ts** y **full-layout.routes.ts**, dentro se agrega un objeto _Route_ de angular/route utilizando lazyloading, ejemplo:

```typescript
import { Routes } from '@angular/router';

export const FULL_LAYOUT_ROUTES: Routes = [
  {
    path: 'dashboard',
    loadChildren: () => import('../pages/dashboard/dashboard.module').then((m) => m.DashboardModule),
  },
  {
    path: 'example',
    loadChildren: () => import('../pages/example-module/example-module.module').then((m) => m.ExampleModuleModule),
    data: {
      title: 'Example',
    },
  },
];
```

## Configuración docker

### Configuración de Variables

Dentro del proyecto existen varas variables para controlar la integración con `payments-hub-bo-frontend` y `RHSSO`, y que son cargadas
al arrancar el app desde el archivo `assets/config/config.json`; dichas variables son:

```ts
export interface IEnvironment {
  api: string;
  timeout: string;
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
  logLevels: string;
}
```

Aunque en realidad el archivo `assets/config/config.json` es generado mediante el script `tools/setenv/setenv.js`
al arrancar la aplicación en `nginx` dentro de un contenedor, leyendo archivo local .env con Docker o las
variables configuradas en Openshift. En ese caso la nomenclatura particular para generarlas es la siguiente:

```md
ANGULAR_API
ANGULAR_TIMEOUT
ANGULAR_TWEETNACL**PRIVATE_KEY
ANGULAR_TWEETNACL**PUBLIC_KEY
ANGULAR_SSO**DISABLE_AT_HASH_CHECK
ANGULAR_SSO**REDIRECT_UR
ANGULAR_SSO**SHOW_DEBUG_INFORMATION
ANGULAR_SSO**REFRESH_INTERVAL
ANGULAR_SSO**SCOPE
ANGULAR_SSO**CLIENT_ID
ANGULAR_SSO**ISSUER
ANGULAR_SSO**REQUIRE_HTTPS
ANGULAR_SSO\_\_RESPONSE_TYPE
```

### Angular Build

Correr el comando `npm run build` para obtener los binarios del proyecto. El resultado del build aparecerá en la carpeta `dist`.

### Servidor Docker

Ejecutar los siguientes comandos en una terminal y luego usar la aplicación en el browser:

1. Crear imagen docker ejecutando `docker build . -t payments-hub-bo-frontend:latest --secret id=npmrc,src=$HOME/.npmrc`
1. Ejecutar el app en contenedor local usando `docker run -it --rm -p 4200:8080 --env-file .env payments-hub-bo-frontend`
1. Abrir navegador en la URL `http://localhost:4200/` para usar el app en puerto mapeado localmente

## Copyright y licencia

Documentacion elaborada por Randy Dominguez con colaboracion de Omar Gaston. | Copyright 2020 - Asociación Popular de Ahorros y Prestamos
