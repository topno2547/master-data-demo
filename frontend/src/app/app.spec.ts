import { ComponentFixture, TestBed } from "@angular/core/testing";

import { HttpErrorResponse } from "@angular/common/http";

import { of, throwError, Subject } from "rxjs";
import { vi } from "vitest";

import { App } from "./app";

import { MasterItem, MasterItemService } from "./services/master-item";

describe("App", () => {
  let fixture: ComponentFixture<App>;
  let app: App;
  let element: HTMLElement;

  const mockItems: MasterItem[] = [
    {
      id: 1,
      code: "BR001",
      name: "Toyota",
      active: true,
    },
    {
      id: 2,
      code: "BR002",
      name: "Honda",
      active: false,
    },
  ];

  const mockService = {
    getAll: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    mockService.getAll.mockReturnValue(of(mockItems));

    mockService.create.mockReturnValue(of(mockItems[0]));

    mockService.update.mockReturnValue(of(mockItems[0]));

    mockService.delete.mockReturnValue(of(undefined));

    await TestBed.configureTestingModule({
      imports: [App],

      providers: [
        {
          provide: MasterItemService,
          useValue: mockService,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(App);
    app = fixture.componentInstance;
    element = fixture.nativeElement;

    fixture.detectChanges();
    await fixture.whenStable();

    // จำลอง dialog สำหรับสภาพแวดล้อม Test
    element.querySelectorAll("dialog").forEach((dialog) => {
      Object.defineProperty(dialog, "showModal", {
        configurable: true,
        value: vi.fn(() => {
          dialog.setAttribute("open", "");
        }),
      });

      Object.defineProperty(dialog, "close", {
        configurable: true,
        value: vi.fn(() => {
          dialog.removeAttribute("open");
        }),
      });
    });
  });

  async function enterValue(selector: string, value: string) {
    const input = element.querySelector(selector) as HTMLInputElement;

    input.value = value;
    input.dispatchEvent(new Event("input"));

    await fixture.whenStable();
    fixture.detectChanges();
  }

  async function refresh() {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  function tableRows() {
    return Array.from(element.querySelectorAll("tbody tr"));
  }

  // สร้าง Component
  it("should create the app", () => {
    expect(app).toBeTruthy();
  });

  // หัวข้อภาษาไทย
  it("should render the page title", () => {
    expect(element.querySelector("h1")?.textContent).toContain("ตั้งค่ารหัสยี่ห้อรถ");
  });

  // โหลดข้อมูล
  it("should display master items", async () => {
    app.loadItems();
    await refresh();

    expect(tableRows().length).toBe(2);
    expect(tableRows()[0].textContent).toContain("Toyota");
  });

  // ค้นหาด้วยชื่อ
  it("should search by name", async () => {
    await enterValue("#search", "honda");
    await refresh();

    expect(tableRows().length).toBe(1);
    expect(tableRows()[0].textContent).toContain("Honda");
  });

  // ค้นหาด้วยรหัส
  it("should search by code", async () => {
    await enterValue("#search", "br001");
    await refresh();

    expect(tableRows().length).toBe(1);
    expect(tableRows()[0].textContent).toContain("Toyota");
  });

  // ค้นหาทันทีขณะพิมพ์
  it("should filter as search text changes", async () => {
    await enterValue("#search", "Honda");

    expect(tableRows().length).toBe(1);
    expect(tableRows()[0].textContent).toContain("Honda");
  });

  it("should filter active items", async () => {
    app.selectStatus("active");
    await refresh();

    expect(tableRows().length).toBe(1);
    expect(tableRows()[0].textContent).toContain("Toyota");
  });

  it("should filter inactive items", async () => {
    app.selectStatus("inactive");
    await refresh();

    expect(tableRows().length).toBe(1);
    expect(tableRows()[0].textContent).toContain("Honda");
  });

  it("should combine live search with status changes", async () => {
    await enterValue("#search", "Honda");
    app.selectStatus("active");
    await refresh();

    expect(tableRows().length).toBe(1);
    expect(element.textContent).toContain("ไม่พบข้อมูล");
    expect(element.textContent).not.toContain("BR002");
  });

  // ล้างกรอง
  it("should clear search filters", async () => {
    await enterValue("#search", "Honda");
    app.selectStatus("inactive");
    app.searchItems();
    await refresh();

    app.clearFilter();
    await refresh();

    expect(tableRows().length).toBe(2);

    const input = element.querySelector("#search") as HTMLInputElement;

    expect(input.value).toBe("");
    expect(element.querySelector(".status-trigger")?.textContent).toContain("ทั้งหมด");
  });

  it("should return to the first page when search text changes", async () => {
    const manyItems = Array.from({ length: 11 }, (_, index) => ({
      id: index + 1,
      code: `BR${String(index + 1).padStart(3, "0")}`,
      name: `Brand ${index + 1}`,
      active: true,
    }));

    mockService.getAll.mockReturnValue(of(manyItems));
    app.loadItems();
    app.goToPage(2);
    await refresh();

    expect(tableRows().length).toBe(1);
    expect(tableRows()[0].textContent).toContain("Brand 11");

    await enterValue("#search", "Brand");
    await refresh();

    expect(tableRows().length).toBe(10);
    expect(tableRows()[0].textContent).toContain("Brand 1");
  });

  // ไม่มีข้อมูล
  it("should show empty state", async () => {
    mockService.getAll.mockReturnValue(of([]));

    app.loadItems();
    await refresh();

    expect(element.textContent).toContain("ไม่พบข้อมูล");
  });

  // API เชื่อมต่อไม่ได้
  it("should show API connection error", async () => {
    mockService.getAll.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 0,
          }),
      ),
    );

    app.loadItems();
    await refresh();

    expect(element.textContent).toContain("ไม่สามารถเชื่อมต่อ API ได้");

    expect(element.querySelector(".empty-cell")).toBeNull();
  });

  it("should retry loading after an API error", async () => {
    mockService.getAll.mockReturnValueOnce(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 0,
          }),
      ),
    );

    app.loadItems();
    await refresh();

    mockService.getAll.mockReturnValueOnce(of(mockItems));

    const retryButton = Array.from(element.querySelectorAll("button")).find(
      (button) => button.textContent?.includes("ลองอีกครั้ง"),
    );

    retryButton?.click();
    await refresh();

    expect(tableRows().length).toBe(2);
    expect(element.textContent).not.toContain("ไม่สามารถเชื่อมต่อ API ได้");
  });

  // กำลังโหลด
  it("should show loading state", async () => {
    const pending = new Subject<MasterItem[]>();

    mockService.getAll.mockReturnValue(pending);

    app.loadItems();
    await refresh();

    expect(element.textContent).toContain("กำลังโหลดข้อมูล");

    pending.next(mockItems);
    pending.complete();

    await refresh();

    expect(tableRows().length).toBe(2);
  });

  // ไม่บันทึกข้อมูลว่าง
  it("should reject blank form values", async () => {
    app.openModal();

    app.saveItem();
    await refresh();

    expect(element.textContent).toContain("กรุณากรอกรหัสยี่ห้อรถ");

    expect(element.textContent).toContain("กรุณากรอกชื่อยี่ห้อรถ");

    expect(mockService.create).not.toHaveBeenCalled();
  });

  // เพิ่มข้อมูล
  it("should create a valid item", async () => {
    app.openModal();
    await refresh();

    await enterValue("#brand-code", "BR003");
    await enterValue("#brand-name", "Mazda");

    app.saveItem();
    await refresh();

    expect(mockService.create).toHaveBeenCalledWith({
      code: "BR003",
      name: "Mazda",
      active: true,
    });
  });

  it("should prevent duplicate save requests", async () => {
    const pending = new Subject<MasterItem>();
    mockService.create.mockReturnValue(pending);

    app.openModal();
    await refresh();

    await enterValue("#brand-code", "BR004");
    await enterValue("#brand-name", "Subaru");

    app.saveItem();
    app.saveItem();

    expect(mockService.create).toHaveBeenCalledTimes(1);

    pending.next(mockItems[0]);
    pending.complete();
    await refresh();
  });

  // ข้อผิดพลาดรหัสซ้ำ
  it("should show duplicate code error", async () => {
    mockService.create.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 422,
            error: {
              error: {
                code: "validation_failed",
                message: "Master item is invalid",
                fields: {
                  code: ["has already been taken"],
                },
              },
            },
          }),
      ),
    );

    app.openModal();
    await refresh();

    await enterValue("#brand-code", "BR001");
    await enterValue("#brand-name", "Toyota");

    app.saveItem();
    await refresh();

    expect(element.textContent).toContain("รหัสยี่ห้อรถนี้มีอยู่แล้ว");
  });

  // แก้ไขข้อมูล
  it("should update an existing item", async () => {
    app.editItem(mockItems[0]);
    await refresh();

    await enterValue("#brand-name", "Toyota Thailand");

    app.saveItem();
    await refresh();

    expect(mockService.update).toHaveBeenCalledWith(1, {
      code: "BR001",
      name: "Toyota Thailand",
      active: true,
    });
  });

  // ลบข้อมูล
  it("should delete the selected item", async () => {
    app.openDeleteModal(mockItems[0]);

    app.deleteItem();
    await refresh();

    expect(mockService.delete).toHaveBeenCalledWith(1);
  });

  it("should prevent duplicate delete requests", async () => {
    const pending = new Subject<void>();
    mockService.delete.mockReturnValue(pending);

    app.openDeleteModal(mockItems[0]);

    app.deleteItem();
    app.deleteItem();

    expect(mockService.delete).toHaveBeenCalledTimes(1);

    pending.next();
    pending.complete();
    await refresh();
  });

  // ยกเลิกการลบ
  it("should not delete when cancelled", async () => {
    app.openDeleteModal(mockItems[0]);
    app.closeDeleteModal();

    expect(mockService.delete).not.toHaveBeenCalled();
  });

  it("should close the item dialog when Escape is pressed", async () => {
    app.openModal();
    await refresh();

    const dialog = element
      .querySelector("#item-dialog-title")
      ?.closest("dialog");
    dialog?.dispatchEvent(new Event("cancel", { cancelable: true }));
    await refresh();

    expect(dialog?.hasAttribute("open")).toBe(false);
  });
});
