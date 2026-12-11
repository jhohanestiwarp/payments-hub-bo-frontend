# Dynamic Table

`DynamicTableComponent` renderiza tablas de ng-zorro a partir de columnas tipadas. Es standalone y está optimizado con `OnPush`. La paginación y el ordenamiento se emiten al consumidor; el componente no ordena ni pagina datos localmente.

## Uso básico

```typescript
import { Component } from '@angular/core';
import { DynamicTableComponent } from 'src/app/shared/components/dynamic-table/dynamic-table.component';
import { DynamicTableColumn, DynamicTableQuery } from 'src/app/shared/components/dynamic-table/dynamic-table.interface';

interface Payment {
  id: number;
  reference: string;
  amount: number;
}

@Component({
  standalone: true,
  imports: [DynamicTableComponent],
  template: `
    <app-dynamic-table
      [data]="payments"
      [columns]="columns"
      [trackBy]="trackBy"
      [loading]="loading"
      [pageIndex]="query.pageIndex"
      [pageSize]="query.pageSize"
      [total]="total"
      [rowActions]="actions"
      (queryChange)="load($event)"
    ></app-dynamic-table>

    <ng-template #actions let-row let-index="index">
      <button type="button" (click)="open(row)">Ver #{{ index + 1 }}</button>
    </ng-template>
  `,
})
export class PaymentsComponent {
  readonly columns: DynamicTableColumn<Payment>[] = [
    { key: 'id', label: 'ID', align: 'center', width: '80px', sortable: true },
    { key: 'reference', label: 'Referencia', sortable: true },
    { key: 'amount', label: 'Monto', align: 'right', value: (row) => row.amount.toFixed(2) },
  ];
  readonly trackBy: keyof Payment = 'id';

  payments: Payment[] = [];
  loading = false;
  total = 0;
  query: DynamicTableQuery = { pageIndex: 1, pageSize: 10, sort: null };

  load(query: DynamicTableQuery): void {
    this.query = query;
    // Realizar la petición server-side con pageIndex, pageSize y sort.
  }

  open(row: Payment): void {
    console.log(row);
  }
}
```

## Inputs

| Input                            | Tipo                               | Default                    | Descripción                                                                                   |
| -------------------------------- | ---------------------------------- | -------------------------- | --------------------------------------------------------------------------------------------- |
| `data`                           | `readonly T[]`                     | `[]`                       | Datos de la página actual.                                                                    |
| `columns`                        | `readonly DynamicTableColumn<T>[]` | Requerido                  | Definición única de columnas.                                                                 |
| `trackBy`                        | `keyof T \| ((row: T) => unknown)` | Identidad del objeto       | Clave estable para filas. Requerida en la práctica para datos que llegan paginados desde API. |
| `loading`                        | `boolean`                          | `false`                    | Deshabilita interacción y muestra el loading de ng-zorro.                                     |
| `pageIndex`, `pageSize`, `total` | `number`                           | `1`, `10`, `0`             | Estado controlado de paginación server-side.                                                  |
| `pageSizeOptions`                | `readonly number[]`                | `[10, 20, 50, 100]`        | Tamaños disponibles.                                                                          |
| `selectedKeys`                   | `readonly unknown[]`               | `[]`                       | Selección controlada por una clave estable.                                                   |
| `sort`                           | `DynamicTableSort \| null`         | `null`                     | Orden server-side controlado.                                                                 |
| `rowActions`                     | `TemplateRef`                      | `null`                     | Plantilla de acciones; recibe `$implicit: T` e `index`.                                       |
| `bordered`                       | `boolean`                          | `true`                     | Activa los bordes de la tabla.                                                                |
| `size`                           | `NzTableSize`                      | `'small'`                  | Tamaño visual de la tabla.                                                                    |
| `scrollX`                        | `string \| null`                   | `null`                     | Scroll horizontal, por ejemplo `1100px`.                                                      |
| `caption`                        | `string`                           | `''`                       | Descripción accesible de la tabla.                                                            |
| `emptyText`                      | `string`                           | `No hay datos disponibles` | Texto del estado vacío.                                                                       |
| `pagination`                     | `boolean`                          | `true`                     | Muestra u oculta la paginación.                                                               |
| `showSizeChanger`                | `boolean`                          | `true`                     | Muestra el selector de tamaño de página.                                                       |
| `selectable`                     | `boolean`                          | `false`                    | Habilita casillas de selección por fila.                                                      |
| `actionsLabel`                   | `string`                           | `'Acciones'`               | Etiqueta de la columna de acciones.                                                           |
| `selectionHeaderLabel`           | `string`                           | `Seleccionar todas las filas` | Etiqueta accesible de la selección global.                                                |
| `selectionRowLabel`              | `(index: number) => string`        | `Seleccionar fila N`        | Genera la etiqueta accesible de cada fila.                                                     |

Las columnas admiten `key`, `label`, `value`, `template`, `align`, `width`,
`sortable`, `sortKey` y `fixed: 'left' | 'right'`. Las claves no pueden
duplicarse; de lo contrario el componente lanza un error.

## Outputs

- `pageChange(index)`: página solicitada.
- `pageSizeChange(size)`: nuevo tamaño.
- `sortChange(sort)`: clave y dirección (`ascend`, `descend` o `null`).
- `queryChange(query)`: evento consolidado para recargar desde backend. El ordenamiento reinicia `pageIndex` a `1`.
- `selectionChange(selection)`: keys seleccionadas y filas disponibles en la página actual.

## Valores y plantillas por columna

`value(row)` transforma el valor mostrado sin modificar la fila original:

```ts
const columns: DynamicTableColumn<Payment>[] = [
  {
    key: 'amount',
    label: 'Monto',
    value: (row) => row.amount.toFixed(2),
  },
];
```

Cuando una celda necesita HTML, componentes o estilos condicionales, configure
`template`. La plantilla recibe este contexto:

| Variable        | Contenido                                                   |
| --------------- | ----------------------------------------------------------- |
| `$implicit`     | Fila completa (`T`). Se consume con `let-row`.              |
| `value`         | Resultado de `value(row)` o el valor directo de `row[key]`. |
| `index`         | Índice de la fila en la página actual.                       |

Como la referencia de `TemplateRef` solo existe después de inicializar la
vista, puede asignarse a la columna en `ngAfterViewInit`:

```ts
import {
  AfterViewInit,
  Component,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { DynamicTableComponent } from './dynamic-table.component';
import { DynamicTableColumn } from './dynamic-table.interface';

@Component({
  standalone: true,
  imports: [DynamicTableComponent, NzTagModule],
  template: `
    <app-dynamic-table [data]="payments" [columns]="columns" />

    <ng-template #amountTemplate let-row let-value="value" let-index="index">
      <nz-tag [nzColor]="row.amount > 0 ? 'success' : 'error'">
        {{ value }}
      </nz-tag>
    </ng-template>
  `,
})
export class PaymentsComponent implements AfterViewInit {
  payments: Payment[] = [];
  readonly amountTemplate =
    viewChild.required<TemplateRef<unknown>>('amountTemplate');

  columns: DynamicTableColumn<Payment>[] = [
    {
      key: 'amount',
      label: 'Monto',
      value: (row) => row.amount.toFixed(2),
    },
  ];

  ngAfterViewInit(): void {
    this.columns = this.columns.map((column) =>
      column.key === 'amount'
        ? { ...column, template: this.amountTemplate() }
        : column
    );
  }
}
```

Si una columna no define `template`, `DynamicTableComponent` muestra
`cell.value` mediante interpolación. El contenido definido en `template` se
renderiza con `ngTemplateOutlet`; no se interpreta HTML desde cadenas.

## Identidad y rendimiento

Configure `trackBy="id"` o una función que devuelva una clave única y estable. El componente valida claves duplicadas y lanza un error descriptivo. Los callbacks `value(row)` deben ser puros; si dependen de estado externo, actualice la referencia de `columns` o `data` al cambiar ese estado.

La selección se conserva entre páginas mediante keys. Si una fila seleccionada no pertenece a la página actual, su key seguirá en el evento, mientras que `rows` solo contendrá las filas seleccionadas disponibles.
