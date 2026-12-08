import { ComponentFixture, TestBed } from "@angular/core/testing";
import { SharedInput } from "./input";

describe('SharedInput', () => {
  let fixture: ComponentFixture<SharedInput>;
  let component: SharedInput;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedInput],
    }).compileComponents();

    fixture = TestBed.createComponent(SharedInput);
    component = fixture.componentInstance;
    fixture.componentRef.setInput("inputId", "test-input");
    fixture.detectChanges();
  });

  // ทดสอบว่าสร้าง Component ได้
  it("should create", () => {
    expect(component).toBeTruthy();
  });

  // ทดสอบการรับค่าจาก Component แม่
  it("should display input value", () => {
    fixture.componentRef.setInput("value", "Toyota");
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector("input");

    expect(input.value).toBe("Toyota");
  });

  // ทดสอบข้อความแนะนำ
  it("should display placeholder", () => {
    fixture.componentRef.setInput("placeholder", "ค้นหาข้อมูล");
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector("input");

    expect(input.placeholder).toBe("ค้นหาข้อมูล");
  });

  // ทดสอบ ID, name และ type
  it("should display input attributes", () => {
    fixture.componentRef.setInput("inputId", "search");
    fixture.componentRef.setInput("name", "search");
    fixture.componentRef.setInput("type", "search");
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector("input");

    expect(input.id).toBe("search");
    expect(input.name).toBe("search");
    expect(input.type).toBe("search");
  });

  // ทดสอบการส่งข้อความกลับไปยัง Component แม่
  it("should emit value when input changes", () => {
    let emittedValue = "";

    component.valueChange.subscribe((value) => {
      emittedValue = value;
    });

    const input = fixture.nativeElement.querySelector("input");

    input.value = "Honda";
    input.dispatchEvent(new Event("input"));

    expect(emittedValue).toBe("Honda");
  });

  it("should render label, required and maxlength attributes", () => {
    fixture.componentRef.setInput("label", "รหัสยี่ห้อรถ");
    fixture.componentRef.setInput("required", true);
    fixture.componentRef.setInput("maxLength", 20);
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector("input");

    expect(fixture.nativeElement.querySelector("label")?.textContent).toContain(
      "รหัสยี่ห้อรถ",
    );
    expect(input.required).toBe(true);
    expect(input.maxLength).toBe(20);
  });

  it("should render validation error and accessibility attributes", () => {
    fixture.componentRef.setInput("error", "กรุณากรอกรหัส");
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector("input");

    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("aria-describedby")).toBe("test-input-feedback");
    expect(fixture.nativeElement.querySelector("[role=alert]")?.textContent).toContain(
      "กรุณากรอกรหัส",
    );
  });

  it("should support disabled inputs", () => {
    fixture.componentRef.setInput("disabled", true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector("input").disabled).toBe(true);
  });
});
