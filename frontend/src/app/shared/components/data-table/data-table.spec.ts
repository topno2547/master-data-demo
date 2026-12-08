import { Component, signal } from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { vi } from "vitest";
import {
  DataTableCell,
  DataTableColumn,
  SharedDataTable,
} from "./data-table";

interface TestRow {
  id: number;
  name: string;
  active: boolean;
}

@Component({
  imports: [SharedDataTable, DataTableCell],
  template: `
    <app-shared-data-table
      [columns]="columns"
      [rows]="rows()"
      [rowTrackBy]="trackRow"
      ariaLabel="ตารางทดสอบ"
    >
      <ng-template appDataTableCell="active" let-row>
        <span class="custom-status">{{ row.active ? "ใช้งาน" : "ไม่ใช้งาน" }}</span>
      </ng-template>

      <ng-template appDataTableCell="actions" let-row>
        <button type="button" class="edit-row" (click)="edit(row)">แก้ไข</button>
      </ng-template>
    </app-shared-data-table>
  `,
})
class DataTableTestHost {
  columns: DataTableColumn<TestRow>[] = [
    { key: "id", header: "ID", align: "center" },
    { key: "name", header: "ชื่อ" },
    { key: "active", header: "สถานะ" },
    { key: "actions", header: "จัดการ" },
  ];

  readonly rows = signal<TestRow[]>([
    { id: 1, name: "Toyota", active: true },
    { id: 2, name: "Honda", active: false },
  ]);

  readonly edit = vi.fn();
  readonly trackRow = (row: TestRow) => row.id;
}

describe("SharedDataTable", () => {
  let fixture: ComponentFixture<DataTableTestHost>;
  let host: DataTableTestHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DataTableTestHost],
    }).compileComponents();

    fixture = TestBed.createComponent(DataTableTestHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("should render column headers and rows", () => {
    expect(fixture.nativeElement.querySelectorAll("thead th").length).toBe(4);
    expect(fixture.nativeElement.querySelectorAll("tbody tr").length).toBe(2);
    expect(fixture.nativeElement.textContent).toContain("Toyota");
  });

  it("should render custom cell templates", () => {
    const statuses = fixture.nativeElement.querySelectorAll(".custom-status");

    expect(statuses[0].textContent).toContain("ใช้งาน");
    expect(statuses[1].textContent).toContain("ไม่ใช้งาน");
  });

  it("should allow projected actions to call the parent", () => {
    fixture.nativeElement.querySelector(".edit-row").click();

    expect(host.edit).toHaveBeenCalledWith(host.rows()[0]);
  });

  it("should render the empty state", () => {
    host.rows.set([]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector(".empty-cell").textContent).toContain(
      "ไม่พบข้อมูล",
    );
  });

  it("should expose an accessible table region", () => {
    const region = fixture.nativeElement.querySelector('[role="region"]');

    expect(region.getAttribute("aria-label")).toBe("ตารางทดสอบ");
    expect(region.getAttribute("tabindex")).toBe("0");
  });

  it("should reuse rows when the tracking key is unchanged", () => {
    const originalRow = fixture.nativeElement.querySelector("tbody tr");

    host.rows.set([
      { id: 1, name: "Toyota Updated", active: true },
      { id: 2, name: "Honda", active: false },
    ]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector("tbody tr")).toBe(originalRow);
    expect(originalRow.textContent).toContain("Toyota Updated");
  });
});
