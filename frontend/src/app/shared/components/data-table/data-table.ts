import { NgTemplateOutlet } from "@angular/common";
import {
  Component,
  Directive,
  TemplateRef,
  contentChildren,
  inject,
  input,
} from "@angular/core";

export type DataTableAlignment = "center" | "left" | "right";
export type DataTableCellValue =
  | boolean
  | null
  | number
  | string
  | undefined;

export interface DataTableColumn<T extends object> {
  key: string;
  header: string;
  value?: (row: T) => DataTableCellValue;
  width?: string;
  align?: DataTableAlignment;
}

export interface DataTableCellContext<T extends object> {
  $implicit: T;
  column: DataTableColumn<T>;
}

@Directive({
  selector: "ng-template[appDataTableCell]",
  standalone: true,
})
export class DataTableCell<T extends object = Record<string, unknown>> {
  readonly cellKey = input.required<string>({ alias: "appDataTableCell" });
  readonly template = inject(TemplateRef<DataTableCellContext<T>>);
}

@Component({
  selector: "app-shared-data-table",
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: "./data-table.html",
  styleUrl: "./data-table.css",
})
export class SharedDataTable<T extends object> {
  readonly columns = input.required<readonly DataTableColumn<T>[]>();
  readonly rows = input<readonly T[]>([]);
  readonly emptyMessage = input("ไม่พบข้อมูล");
  readonly ariaLabel = input("ตารางข้อมูล");
  readonly minWidth = input("650px");
  readonly rowTrackBy = input<(row: T) => unknown>((row) => row);

  private readonly customCells = contentChildren<DataTableCell<T>>(DataTableCell);

  protected trackRow(row: T): unknown {
    return this.rowTrackBy()(row);
  }

  protected cellTemplate(key: string): TemplateRef<DataTableCellContext<T>> | null {
    return this.customCells().find((cell) => cell.cellKey() === key)?.template ?? null;
  }

  protected displayValue(row: T, column: DataTableColumn<T>): string {
    const value = column.value
      ? column.value(row)
      : this.readProperty(row, column.key);

    return value === null || value === undefined ? "" : String(value);
  }

  private readProperty(row: T, key: string): DataTableCellValue {
    if (!(key in row)) {
      return undefined;
    }

    const value = row[key as keyof T];

    if (typeof value === "boolean") {
      return value;
    }

    if (typeof value === "number") {
      return value;
    }

    if (typeof value === "string") {
      return value;
    }

    if (value === null || value === undefined) {
      return undefined;
    }

    return String(value);
  }
}
