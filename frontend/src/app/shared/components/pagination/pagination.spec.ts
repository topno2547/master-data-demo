import { ComponentFixture, TestBed } from "@angular/core/testing";
import { SharedPagination } from "./pagination";

describe("SharedPagination", () => {
  let fixture: ComponentFixture<SharedPagination>;
  let component: SharedPagination;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedPagination],
    }).compileComponents();

    fixture = TestBed.createComponent(SharedPagination);
    component = fixture.componentInstance;
    fixture.componentRef.setInput("activePage", 2);
    fixture.componentRef.setInput("totalPages", 3);
    fixture.componentRef.setInput("totalEntries", 25);
    fixture.componentRef.setInput("startEntry", 11);
    fixture.componentRef.setInput("endEntry", 20);
    fixture.componentRef.setInput("pageNumbers", [1, 2, 3]);
    fixture.detectChanges();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });

  it("should display the entry range", () => {
    expect(fixture.nativeElement.querySelector(".pagination-info").textContent).toContain(
      "แสดง 11–20 จาก 25 รายการ",
    );
  });

  it("should render every page number", () => {
    const pageButtons = fixture.nativeElement.querySelectorAll(
      '[aria-label^="หน้า "]',
    );

    expect(pageButtons.length).toBe(3);
  });

  it("should mark the active page for accessibility", () => {
    const activeButton = fixture.nativeElement.querySelector('[aria-current="page"]');

    expect(activeButton.textContent.trim()).toBe("2");
  });

  it("should emit the requested page", () => {
    let requestedPage = 0;
    component.pageChange.subscribe((page) => {
      requestedPage = page;
    });

    fixture.nativeElement.querySelector('[aria-label="หน้าถัดไป"]').click();

    expect(requestedPage).toBe(3);
  });

  it("should disable backward navigation on the first page", () => {
    fixture.componentRef.setInput("activePage", 1);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[aria-label="หน้าแรก"]').disabled).toBe(
      true,
    );
    expect(
      fixture.nativeElement.querySelector('[aria-label="หน้าก่อนหน้า"]').disabled,
    ).toBe(true);
  });

  it("should disable forward navigation on the last page", () => {
    fixture.componentRef.setInput("activePage", 3);
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('[aria-label="หน้าถัดไป"]').disabled,
    ).toBe(true);
    expect(
      fixture.nativeElement.querySelector('[aria-label="หน้าสุดท้าย"]').disabled,
    ).toBe(true);
  });

  it("should ignore pages outside the valid range", () => {
    let emitted = false;
    component.pageChange.subscribe(() => {
      emitted = true;
    });

    component.requestPage(4);

    expect(emitted).toBe(false);
  });
});
