import { TestBed } from "@angular/core/testing";

import { provideHttpClient } from "@angular/common/http";

import {
  HttpTestingController,
  provideHttpClientTesting,
} from "@angular/common/http/testing";

import { MasterItemService, MasterItem } from "./master-item";

describe("MasterItemService", () => {
  let service: MasterItemService;
  let httpTesting: HttpTestingController;

  const apiUrl = "/api/master_items";

  const mockItem: MasterItem = {
    id: 1,
    code: "BR001",
    name: "Toyota",
    active: true,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(MasterItemService);

    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  // สร้าง Service
  it("should be created", () => {
    expect(service).toBeTruthy();
  });

  // GET
  it("should get all master items", () => {
    service.getAll().subscribe((items) => {
      expect(items).toEqual([mockItem]);
    });

    const request = httpTesting.expectOne(apiUrl);

    expect(request.request.method).toBe("GET");

    request.flush([mockItem]);
  });

  // POST
  it("should create a master item", () => {
    const payload = {
      code: "BR001",
      name: "Toyota",
      active: true,
    };

    service.create(payload).subscribe((item) => {
      expect(item).toEqual(mockItem);
    });

    const request = httpTesting.expectOne(apiUrl);

    expect(request.request.method).toBe("POST");

    expect(request.request.body).toEqual({
      master_item: payload,
    });

    request.flush(mockItem);
  });

  // PATCH
  it("should update a master item", () => {
    const payload = {
      code: "BR001",
      name: "Toyota Thailand",
      active: false,
    };

    const updatedItem = {
      id: 1,
      ...payload,
    };

    service.update(1, payload).subscribe((item) => {
      expect(item).toEqual(updatedItem);
    });

    const request = httpTesting.expectOne(`${apiUrl}/1`);

    expect(request.request.method).toBe("PATCH");

    expect(request.request.body).toEqual({
      master_item: payload,
    });

    request.flush(updatedItem);
  });

  // DELETE
  it("should delete a master item", () => {
    service.delete(1).subscribe();

    const request = httpTesting.expectOne(`${apiUrl}/1`);

    expect(request.request.method).toBe("DELETE");

    request.flush(null, {
      status: 204,
      statusText: "No Content",
    });
  });

  // API Error
  it("should return API errors", () => {
    service.getAll().subscribe({
      next: () => {
        throw new Error("Expected an API error");
      },

      error: (error) => {
        expect(error.status).toBe(500);
      },
    });

    const request = httpTesting.expectOne(apiUrl);

    request.flush(
      {
        error: "Internal Server Error",
      },
      {
        status: 500,
        statusText: "Internal Server Error",
      },
    );
  });
});
