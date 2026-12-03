import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface MasterItem {
  id: number;
  code: string;
  name: string;
  active: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class MasterItemService {
  private http = inject(HttpClient);
  private readonly apiUrl = '/api/master_items';

  // READ
  getAll() {
    return this.http.get<MasterItem[]>(this.apiUrl);
  }

  // CREATE
  create(item: Omit<MasterItem, 'id'>) {
    return this.http.post<MasterItem>(this.apiUrl, {
      master_item: item,
    });
  }

  // UPDATE
  update(id: number, item: Omit<MasterItem, 'id'>) {
    return this.http.patch<MasterItem>(`${this.apiUrl}/${id}`, {
      master_item: item,
    });
  }

  // DELETE
  delete(id: number) {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
