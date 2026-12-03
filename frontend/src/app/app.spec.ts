import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HttpErrorResponse } from '@angular/common/http';

import { of, throwError, Subject } from 'rxjs';
import { vi } from 'vitest';

import { App } from './app';

import { MasterItem, MasterItemService } from './services/master-item';

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let app: App;
  let element: HTMLElement;

  const mockItems: MasterItem[] = [
    {
      id: 1,
      code: 'BR001',
      name: 'Toyota',
      active: true,
    },
    {
      id: 2,
      code: 'BR002',
      name: 'Honda',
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
    element.querySelectorAll('dialog').forEach((dialog) => {
      Object.defineProperty(dialog, 'showModal', {
        configurable: true,
        value: vi.fn(() => {
          dialog.setAttribute('open', '');
        }),
      });

      Object.defineProperty(dialog, 'close', {
        configurable: true,
        value: vi.fn(() => {
          dialog.removeAttribute('open');
        }),
      });
    });
  });

  async function enterValue(selector: string, value: string) {
    const input = element.querySelector(selector) as HTMLInputElement;

    input.value = value;
    input.dispatchEvent(new Event('input'));

    await fixture.whenStable();
    fixture.detectChanges();
  }

  async function refresh() {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  function tableRows() {
    return Array.from(element.querySelectorAll('tbody tr'));
  }

  // สร้าง Component
  it('should create the app', () => {
    expect(app).toBeTruthy();
  });

  // หัวข้อภาษาไทย
  it('should render the page title', () => {
    expect(element.querySelector('h1')?.textContent).toContain('ตั้งค่ารหัสยี่ห้อรถ');
  });

  // โหลดข้อมูล
  it('should display master items', async () => {
    app.loadItems();
    await refresh();

    expect(tableRows().length).toBe(2);
    expect(tableRows()[0].textContent).toContain('Toyota');
  });

  // ค้นหาด้วยชื่อ
  it('should search by name', async () => {
    await enterValue('#search', 'honda');

    app.searchItems();
    await refresh();

    expect(tableRows().length).toBe(1);
    expect(tableRows()[0].textContent).toContain('Honda');
  });

  // ค้นหาด้วยรหัส
  it('should search by code', async () => {
    await enterValue('#search', 'br001');

    app.searchItems();
    await refresh();

    expect(tableRows().length).toBe(1);
    expect(tableRows()[0].textContent).toContain('Toyota');
  });

  // ยังไม่ค้นหาจนกดปุ่ม
  it('should wait until search is submitted', async () => {
    await enterValue('#search', 'Honda');

    expect(tableRows().length).toBe(2);
  });

  // ล้างกรอง
  it('should clear search filters', async () => {
    await enterValue('#search', 'Honda');

    app.searchItems();
    await refresh();

    app.clearFilter();
    await refresh();

    expect(tableRows().length).toBe(2);

    const input = element.querySelector('#search') as HTMLInputElement;

    expect(input.value).toBe('');
  });

  // ไม่มีข้อมูล
  it('should show empty state', async () => {
    mockService.getAll.mockReturnValue(of([]));

    app.loadItems();
    await refresh();

    expect(element.textContent).toContain('ไม่พบข้อมูล');
  });

  // API เชื่อมต่อไม่ได้
  it('should show API connection error', async () => {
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

    expect(element.textContent).toContain('ไม่สามารถเชื่อมต่อ API ได้');

    expect(element.querySelector('.empty-cell')).toBeNull();
  });

  // กำลังโหลด
  it('should show loading state', async () => {
    const pending = new Subject<MasterItem[]>();

    mockService.getAll.mockReturnValue(pending);

    app.loadItems();
    await refresh();

    expect(element.textContent).toContain('กำลังโหลดข้อมูล');

    pending.next(mockItems);
    pending.complete();

    await refresh();

    expect(tableRows().length).toBe(2);
  });

  // ไม่บันทึกข้อมูลว่าง
  it('should reject blank form values', async () => {
    app.openModal();

    app.saveItem();
    await refresh();

    expect(element.textContent).toContain('กรุณากรอกรหัสยี่ห้อรถ');

    expect(element.textContent).toContain('กรุณากรอกชื่อยี่ห้อรถ');

    expect(mockService.create).not.toHaveBeenCalled();
  });

  // เพิ่มข้อมูล
  it('should create a valid item', async () => {
    app.openModal();
    await refresh();

    await enterValue('#brand-code', 'BR003');
    await enterValue('#brand-name', 'Mazda');

    app.saveItem();
    await refresh();

    expect(mockService.create).toHaveBeenCalledWith({
      code: 'BR003',
      name: 'Mazda',
      active: true,
    });
  });

  // ข้อผิดพลาดรหัสซ้ำ
  it('should show duplicate code error', async () => {
    mockService.create.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 422,
            error: {
              code: ['has already been taken'],
            },
          }),
      ),
    );

    app.openModal();
    await refresh();

    await enterValue('#brand-code', 'BR001');
    await enterValue('#brand-name', 'Toyota');

    app.saveItem();
    await refresh();

    expect(element.textContent).toContain('รหัสยี่ห้อรถนี้มีอยู่แล้ว');
  });

  // แก้ไขข้อมูล
  it('should update an existing item', async () => {
    app.editItem(mockItems[0]);
    await refresh();

    await enterValue('#brand-name', 'Toyota Thailand');

    app.saveItem();
    await refresh();

    expect(mockService.update).toHaveBeenCalledWith(1, {
      code: 'BR001',
      name: 'Toyota Thailand',
      active: true,
    });
  });

  // ลบข้อมูล
  it('should delete the selected item', async () => {
    app.openDeleteModal(mockItems[0]);

    app.deleteItem();
    await refresh();

    expect(mockService.delete).toHaveBeenCalledWith(1);
  });

  // ยกเลิกการลบ
  it('should not delete when cancelled', async () => {
    app.openDeleteModal(mockItems[0]);
    app.closeDeleteModal();

    expect(mockService.delete).not.toHaveBeenCalled();
  });
});
