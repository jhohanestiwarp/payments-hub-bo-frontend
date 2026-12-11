# Dynamic Form

`DynamicFormComponent` construye un formulario reactivo a partir de una lista de campos. Es un componente standalone: se importa directamente en el componente o módulo que lo utiliza; no se exporta desde `ComponentsModule`.

## Ejemplo de uso

```typescript
import { Component, viewChild } from '@angular/core';
import { DynamicFormComponent } from 'src/app/shared/components/dynamic-form/dynamic-form.component';
import { DynamicField } from 'src/app/shared/components/dynamic-form/dynamic-form.interface';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [DynamicFormComponent],
  template: `
    <app-dynamic-form [fields]="fields" layout="vertical" [gutter]="16"></app-dynamic-form>
    <button type="button" (click)="save()">Guardar</button>
    <button type="button" (click)="reset()">Limpiar</button>
  `,
})
export class UserFormComponent {
  readonly dynamicForm = viewChild.required(DynamicFormComponent);

  readonly fields: DynamicField[] = [
    {
      type: 'input',
      name: 'name',
      label: 'Nombre',
      placeholder: 'Escriba su nombre',
      colSpan: { xs: 24, md: 12 },
      validators: [{ type: 'required', message: 'El nombre es obligatorio' }],
    },
    {
      type: 'input',
      name: 'email',
      label: 'Correo',
      colSpan: { xs: 24, md: 12 },
      validators: [
        { type: 'required', message: 'El correo es obligatorio' },
        { type: 'email', message: 'Ingrese un correo válido' },
      ],
    },
    {
      type: 'select',
      name: 'role',
      label: 'Rol',
      initialValue: 'reader',
      options: [
        { label: 'Lector', value: 'reader' },
        { label: 'Administrador', value: 'admin' },
      ],
    },
  ];

  save(): void {
    const form = this.dynamicForm();
    if (!form.validate()) {
      form.markAllAsTouched();
      return;
    }

    const values = form.getValue();
    console.log(values);
  }

  reset(): void {
    this.dynamicForm().reset();
  }
}
```

En un componente declarado en un `NgModule`, agregue `DynamicFormComponent` a los `imports` del módulo.

## Entradas del componente

| Entrada  | Tipo                     | Valor predeterminado | Descripción                                                     |
| -------- | ------------------------ | -------------------- | --------------------------------------------------------------- |
| `fields` | `DynamicField[]`         | Obligatoria          | Definición de los campos. Cada `name` debe ser único.           |
| `layout` | `'vertical' \| 'inline'` | `'vertical'`         | Layout general del formulario. Cada campo puede sobrescribirlo. |
| `gutter` | `number`                 | `16`                 | Separación de la grilla de Ng Zorro.                            |

Cambiar la referencia de `fields` reconstruye el formulario, restablece los valores y las decisiones de visibilidad programáticas, y vuelve a registrar los callbacks `onChange`. Para actualizar valores sin reconstruirlo, use `patchValue` o `setFieldValue`.

## Configuración de campos

Cada `DynamicField` admite las siguientes propiedades:

| Propiedad      | Descripción                                                                                    |
| -------------- | ---------------------------------------------------------------------------------------------- |
| `type`         | Obligatoria. Tipo de control; consulte la tabla siguiente.                                     |
| `name`         | Obligatoria. Nombre único del control y clave en los valores del formulario.                   |
| `label`        | Obligatoria. Etiqueta del campo.                                                               |
| `layout`       | Layout individual (`'vertical'` o `'inline'`); prevalece sobre el layout general.              |
| `placeholder`  | Texto de ayuda en `input`, `password`, `textarea`, `number`, `select`, `multiselect` y `date`. |
| `colSpan`      | Ancho responsive en la grilla de 24 columnas.                                                  |
| `disabled`     | Crea el control deshabilitado.                                                                 |
| `readonly`     | Solo lectura para `input`, `password` y `textarea`.                                            |
| `hidden`       | Oculta inicialmente el campo.                                                                  |
| `options`      | Opciones `{ label, value }` para `select`, `multiselect`, `radio` y grupos de `checkbox`.      |
| `validators`   | Validadores y mensajes de error.                                                               |
| `initialValue` | Valor inicial; si no se proporciona o es `null`, se utiliza `null`.                            |
| `extra`        | Texto adicional bajo el control.                                                               |
| `visibleWhen`  | Condición de visibilidad basada en el valor de otro campo.                                     |
| `onChange`     | Función `(value, form) => void` invocada cuando cambia el valor del control.                   |

### Tipos de campo

| `type`                          | Uso                                                                                                              |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `input`, `password`, `textarea` | Entrada de texto.                                                                                                |
| `number`                        | Entrada numérica.                                                                                                |
| `date`                          | Selector de fecha.                                                                                               |
| `select`, `radio`               | Selección individual entre `options`.                                                                            |
| `multiselect`                   | Selección múltiple; utilice un arreglo como valor inicial, por ejemplo `[]`.                                     |
| `switch`                        | Interruptor.                                                                                                     |
| `checkbox`                      | Sin opciones, un checkbox individual; con `options`, un grupo cuyo valor es un arreglo de valores seleccionados. |

## Layout y columnas

El layout se configura globalmente y puede sobrescribirse por campo:

```html
<app-dynamic-form [fields]="fields" layout="inline" [gutter]="16"></app-dynamic-form>
```

```typescript
const fields: DynamicField[] = [
  { type: 'input', name: 'search', label: 'Buscar', colSpan: { md: 12 } },
  { type: 'input', name: 'code', label: 'Código', layout: 'vertical', colSpan: { md: 12 } },
];
```

`colSpan` admite los breakpoints `xs`, `sm`, `md`, `lg` y `xl`. Cada valor debe ser un entero entre **1 y 24**; un valor inválido produce un error. El valor se hereda hacia los breakpoints posteriores si no se especifica otro. Antes del primer breakpoint configurado se utiliza `24`.

Por ejemplo, `colSpan: { md: 12, xl: 6 }` equivale a `xs: 24`, `sm: 24`, `md: 12`, `lg: 12` y `xl: 6`. Sin `colSpan`, el campo ocupa las 24 columnas en todos los breakpoints.

## Validaciones

Cada validador incluye un `type` y un `message`. Los tipos `min`, `max`, `minLength` y `maxLength` requieren un `value` numérico; `pattern` requiere un string o `RegExp`. `required` y `email` no requieren `value`.

```typescript
const field: DynamicField = {
  type: 'input',
  name: 'code',
  label: 'Código',
  validators: [
    { type: 'required', message: 'El código es obligatorio' },
    { type: 'minLength', value: 3, message: 'Debe tener al menos 3 caracteres' },
    { type: 'pattern', value: /^[A-Z0-9]+$/, message: 'Use letras mayúsculas y números' },
  ],
};
```

Se muestra el mensaje del primer validador configurado que tenga error cuando el control esté modificado o marcado como tocado. `validate()` comprueba el estado; use `markAllAsTouched()` para mostrar los errores al intentar guardar.

## Visibilidad y cambios

```typescript
const fields: DynamicField[] = [
  { type: 'switch', name: 'business', label: 'Es empresa', initialValue: false },
  {
    type: 'input',
    name: 'company',
    label: 'Empresa',
    visibleWhen: { field: 'business', value: true },
    onChange: (value, form) => console.log(value, form.getRawValue()),
  },
];
```

`visibleWhen` compara el valor del campo indicado mediante igualdad estricta. `hideField(name)` y `showField(name)` tienen prioridad sobre `hidden` y `visibleWhen`; `showField` fuerza la visualización hasta que se reconstruya el formulario o se invoque `hideField`.

Ocultar un campo **no** lo deshabilita ni elimina sus validadores o su valor. Si un campo oculto no debe participar en la validación, deshabilítelo explícitamente.

## Métodos públicos

Obtenga la instancia mediante `viewChild` como en el ejemplo inicial.

| Método                                     | Descripción                                                                                      |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| `getValue()`                               | Devuelve todos los valores, incluidos los de controles deshabilitados, mediante `getRawValue()`. |
| `getFieldValue(name)`                      | Devuelve el valor de un campo.                                                                   |
| `patchValue(values)`                       | Actualiza los campos incluidos en el objeto.                                                     |
| `setFieldValue(name, value)`               | Actualiza un campo.                                                                              |
| `reset()`                                  | Restablece los valores iniciales.                                                                |
| `validate()`                               | Actualiza la validez del formulario y devuelve `true` si es válido.                              |
| `markAllAsTouched()`                       | Marca todos los controles como tocados.                                                          |
| `disableField(name)` / `enableField(name)` | Deshabilita o habilita el control.                                                               |
| `hideField(name)` / `showField(name)`      | Oculta o muestra el campo programáticamente.                                                     |
| `getFieldControl(name)`                    | Devuelve el `FormControl` del campo.                                                             |

Los métodos de acceso, habilitación y visibilidad listados que reciben un nombre lanzan un error si el campo no existe. También están disponibles `form()` para acceder al `FormGroup` reactivo y `valid()` para consultar la validez reactiva sin ejecutar validaciones adicionales desde la plantilla.
