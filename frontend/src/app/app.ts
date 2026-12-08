
import {
  Component,
  ElementRef,
  ViewChild,
  DestroyRef,
  signal,
  computed,
  inject,
  afterNextRender,
} from "@angular/core";

import { FormsModule } from "@angular/forms";
import { HttpErrorResponse } from "@angular/common/http";

import { MasterItemService, MasterItem } from "./services/master-item";
import {
  DataTableCell,
  DataTableColumn,
  SharedDataTable,
} from "./shared/components/data-table/data-table";
import { SharedInput } from "./shared/components/input/input";
import { SharedPagination } from "./shared/components/pagination/pagination";

@Component({
  selector: "app-root",
  imports: [
    FormsModule,
    DataTableCell,
    SharedDataTable,
    SharedInput,
    SharedPagination,
  ],
  templateUrl: "./app.html",
  styleUrl: "./app.css",
})
export class App {
  private masterItemService = inject(MasterItemService);
  private destroyRef = inject(DestroyRef);

  @ViewChild("itemDialog", { static: true })
  private itemDialog!: ElementRef<HTMLDialogElement>;

  @ViewChild("deleteDialog", { static: true })
  private deleteDialog!: ElementRef<HTMLDialogElement>;

  // =========================
  // ข้อมูลและสถานะการโหลด
  // =========================

  protected items = signal<MasterItem[]>([]);
  protected isLoading = signal(true);
  protected loadError = signal("");

  protected readonly tableColumns: DataTableColumn<MasterItem>[] = [
    { key: "id", header: "ID", width: "65px", align: "center" },
    { key: "code", header: "รหัส", width: "20%" },
    { key: "name", header: "ชื่อที่แสดง" },
    { key: "active", header: "สถานะ", width: "150px", align: "center" },
    { key: "actions", header: "จัดการ", width: "140px", align: "center" },
  ];

  protected readonly trackMasterItem = (item: MasterItem) => item.id;

  // =========================
  // ระบบค้นหา
  // =========================

  protected searchText = signal("");
  protected searchKeyword = signal("");

  // =========================
  // Status Filter
  // =========================

  protected statusFilter = signal("all");
  protected statusKeyword = signal("all");

  // สถานะเปิด-ปิด Dropdown
  protected isStatusOpen = signal(false);

  // รายการตัวเลือก
  protected statusOptions = [
    { value: "all", label: "ทั้งหมด" },
    { value: "active", label: "ใช้งาน" },
    { value: "inactive", label: "ไม่ใช้งาน" },
  ];

  // ข้อความของสถานะที่เลือก
  protected selectedStatusLabel = computed(() =>
    this.statusOptions.find(
      (option) => option.value === this.statusFilter()
    )?.label ?? "ทั้งหมด"
  );

  // =========================
  // กรองข้อมูล
  // =========================

  protected filteredItems = computed(() => {
    const keyword = this.searchKeyword().trim().toLowerCase();
    const status = this.statusKeyword();

    return this.items().filter((item) => {
      const matchesKeyword =
        item.code.toLowerCase().includes(keyword) ||
        item.name.toLowerCase().includes(keyword);

      const matchesStatus =
        status === "all" ||
        (status === "active" && item.active === true) ||
        (status === "inactive" && item.active === false);

      return matchesKeyword && matchesStatus;
    });
  });

  // =========================
  // ข้อมูลในฟอร์ม
  // =========================

  protected code = signal("");
  protected name = signal("");
  protected active = signal(true);

  protected editingId = signal<number | null>(null);
  protected deletingItem = signal<MasterItem | null>(null);

  // =========================
  // Validation และ Error
  // =========================

  protected codeError = signal("");
  protected nameError = signal("");
  protected formError = signal("");
  protected deleteError = signal("");

  protected isSaving = signal(false);
  protected isDeleting = signal(false);

  // =========================
  // Toast Notification
  // =========================

  protected toastMessage = signal("");

  protected toastType = signal<"success" | "error">("success");

  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  // =========================
  // Constructor
  // =========================

  constructor() {
    afterNextRender(() => {
      this.loadItems();
    });

    this.destroyRef.onDestroy(() => {
      this.clearToastTimer();
    });
  }

  // =========================
  // เปิด Toast
  // =========================

  showToast(message: string, type: "success" | "error" = "success") {
    this.clearToastTimer();

    this.toastMessage.set(message);
    this.toastType.set(type);

    this.toastTimer = setTimeout(() => {
      this.closeToast();
    }, 4000);
  }

  // ปิด Toast
  closeToast() {
    this.clearToastTimer();
    this.toastMessage.set("");
  }

  // ล้าง Timer เดิม
  private clearToastTimer() {
    if (this.toastTimer !== null) {
      clearTimeout(this.toastTimer);
      this.toastTimer = null;
    }
  }

  // =========================
  // READ: โหลดข้อมูล
  // =========================

  loadItems() {
    this.isLoading.set(true);
    this.loadError.set("");

    this.masterItemService.getAll().subscribe({
      next: (data) => {
        this.items.set(data);
        this.isLoading.set(false);
      },

      error: (error: HttpErrorResponse) => {
        this.loadError.set(
          this.getRequestError(error, "ไม่สามารถโหลดข้อมูลได้")
        );

        this.isLoading.set(false);
      },
    });
  }

  // =========================
  // เปิด-ปิด Status Dropdown
  // =========================

  toggleStatusDropdown() {
    this.isStatusOpen.update((value) => !value);
  }

  // เลือกสถานะ
  selectStatus(value: string) {
    this.statusFilter.set(value);
    this.statusKeyword.set(value);
    this.currentPage.set(1);
    this.isStatusOpen.set(false);
  }

  // =========================
  // SEARCH: ค้นหาข้อมูล
  // =========================

  onSearchChange(value: string) {
    this.searchText.set(value);
    this.searchKeyword.set(value.trim());
    this.currentPage.set(1);
  }

  searchItems() {
    this.searchKeyword.set(this.searchText().trim());
    this.statusKeyword.set(this.statusFilter());
    this.currentPage.set(1);
    this.isStatusOpen.set(false);
  }

  // ล้างกรอง
  clearFilter() {
    this.searchText.set("");
    this.searchKeyword.set("");

    this.statusFilter.set("all");
    this.statusKeyword.set("all");

    this.currentPage.set(1);
    this.isStatusOpen.set(false);
  }

  // =========================
  // ล้างข้อความ Error
  // =========================

  private clearFormErrors() {
    this.codeError.set("");
    this.nameError.set("");
    this.formError.set("");
  }

  // =========================
  // เปิด Modal เพิ่มข้อมูล
  // =========================

  openModal() {
    this.editingId.set(null);

    this.code.set("");
    this.name.set("");
    this.active.set(true);

    this.clearFormErrors();
    this.closeToast();

    this.itemDialog.nativeElement.showModal();
  }

  // =========================
  // เปิด Modal แก้ไขข้อมูล
  // =========================

  editItem(item: MasterItem) {
    this.editingId.set(item.id);

    this.code.set(item.code);
    this.name.set(item.name);
    this.active.set(item.active);

    this.clearFormErrors();
    this.closeToast();

    this.itemDialog.nativeElement.showModal();
  }

  // ปิด Modal
  closeModal() {
    if (this.isSaving()) {
      return;
    }

    this.itemDialog.nativeElement.close();
    this.clearFormErrors();
  }

  // รองรับ Escape
  cancelItemDialog(event: Event) {
    event.preventDefault();
    this.closeModal();
  }

  // =========================
  // Validation
  // =========================

  private validateForm(): boolean {
    this.clearFormErrors();

    const code = this.code().trim();
    const name = this.name().trim();

    if (!code) {
      this.codeError.set("กรุณากรอกรหัสยี่ห้อรถ");
    } else if (code.length > 20) {
      this.codeError.set("รหัสต้องไม่เกิน 20 ตัวอักษร");
    }

    if (!name) {
      this.nameError.set("กรุณากรอกชื่อยี่ห้อรถ");
    } else if (name.length > 100) {
      this.nameError.set("ชื่อต้องไม่เกิน 100 ตัวอักษร");
    }

    return !this.codeError() && !this.nameError();
  }

  // =========================
  // CREATE และ UPDATE
  // =========================

  saveItem() {
    if (this.isSaving()) {
      return;
    }

    if (!this.validateForm()) {
      return;
    }

    const item = {
      code: this.code().trim(),
      name: this.name().trim(),
      active: this.active(),
    };

    const id = this.editingId();

    this.isSaving.set(true);

    const request =
      id === null
        ? this.masterItemService.create(item)
        : this.masterItemService.update(id, item);

    request.subscribe({
      next: () => {
        this.isSaving.set(false);

        this.closeModal();

        this.showToast(
          id === null
            ? "เพิ่มข้อมูลสำเร็จ"
            : "แก้ไขข้อมูลสำเร็จ"
        );

        this.loadItems();
      },

      error: (error: HttpErrorResponse) => {
        this.isSaving.set(false);
        this.handleSaveError(error);
      },
    });
  }

  // =========================
  // จัดการ Error จาก Rails
  // =========================

  private handleSaveError(error: HttpErrorResponse) {
    if (error.status === 422) {
      const errors =
        error.error?.error?.fields ??
        error.error?.errors ??
        error.error;

      let hasFieldError = false;

      if (errors?.code) {
        const messages = String(errors.code);

        if (messages.includes("taken")) {
          this.codeError.set(
            "รหัสยี่ห้อรถนี้มีอยู่แล้ว"
          );
        } else {
          this.codeError.set(
            "รหัสยี่ห้อรถไม่ถูกต้องหรือซ้ำกับข้อมูลเดิม"
          );
        }

        hasFieldError = true;
      }

      if (errors?.name) {
        this.nameError.set("ชื่อยี่ห้อรถไม่ถูกต้อง");

        hasFieldError = true;
      }

      if (errors?.active) {
        this.formError.set("สถานะการใช้งานไม่ถูกต้อง");

        hasFieldError = true;
      }

      if (!hasFieldError) {
        this.formError.set(
          "ข้อมูลไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง"
        );
      }

      return;
    }

    this.formError.set(
      this.getRequestError(
        error,
        "ไม่สามารถบันทึกข้อมูลได้"
      )
    );
  }

  // =========================
  // เปิด Modal ยืนยันการลบ
  // =========================

  openDeleteModal(item: MasterItem) {
    this.deletingItem.set(item);
    this.deleteError.set("");

    this.closeToast();

    this.deleteDialog.nativeElement.showModal();
  }

  // ปิด Modal ยืนยันการลบ
  closeDeleteModal() {
    if (this.isDeleting()) {
      return;
    }

    this.deleteDialog.nativeElement.close();

    this.deletingItem.set(null);
    this.deleteError.set("");
  }

  // รองรับ Escape
  cancelDeleteDialog(event: Event) {
    event.preventDefault();
    this.closeDeleteModal();
  }

  // =========================
  // DELETE: ลบข้อมูล
  // =========================

  deleteItem() {
    const item = this.deletingItem();

    if (item === null || this.isDeleting()) {
      return;
    }

    this.isDeleting.set(true);
    this.deleteError.set("");

    this.masterItemService.delete(item.id).subscribe({
      next: () => {
        this.isDeleting.set(false);

        this.closeDeleteModal();

        this.showToast("ลบข้อมูลสำเร็จ");

        this.loadItems();
      },

      error: (error: HttpErrorResponse) => {
        this.isDeleting.set(false);

        this.deleteError.set(
          this.getRequestError(
            error,
            "ไม่สามารถลบข้อมูลได้"
          )
        );
      },
    });
  }

  // =========================
  // แปลง HTTP Error เป็นภาษาไทย
  // =========================

  private getRequestError(
    error: HttpErrorResponse,
    fallback: string
  ): string {
    if ([0, 502, 503, 504].includes(error.status)) {
      return "ไม่สามารถเชื่อมต่อ API ได้ กรุณาลองใหม่";
    }

    if (error.status === 404) {
      return "ไม่พบข้อมูลที่ต้องการ";
    }

    return `${fallback} กรุณาลองใหม่อีกครั้ง`;
  }

  // =========================
  // Pagination: การแบ่งหน้า
  // =========================

  protected pageSize = signal(10);
  protected currentPage = signal(1);

  protected totalEntries = computed(() =>
    this.filteredItems().length
  );

  protected totalPages = computed(() =>
    Math.max(
      1,
      Math.ceil(this.totalEntries() / this.pageSize())
    )
  );

  protected activePage = computed(() =>
    Math.min(this.currentPage(), this.totalPages())
  );

  protected startEntry = computed(() =>
    this.totalEntries() === 0
      ? 0
      : (this.activePage() - 1) * this.pageSize() + 1
  );

  protected endEntry = computed(() =>
    Math.min(
      this.activePage() * this.pageSize(),
      this.totalEntries()
    )
  );

  protected paginatedItems = computed(() => {
    const start =
      (this.activePage() - 1) * this.pageSize();

    return this.filteredItems().slice(
      start,
      start + this.pageSize()
    );
  });

  protected pageNumbers = computed(() =>
    Array.from(
      { length: this.totalPages() },
      (_, i) => i + 1
    )
  );

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }
}
