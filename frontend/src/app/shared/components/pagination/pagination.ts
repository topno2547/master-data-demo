import { Component, input, output } from "@angular/core";

@Component({
  selector: "app-shared-pagination",
  standalone: true,
  templateUrl: "./pagination.html",
  styleUrl: "./pagination.css",
})
export class SharedPagination {
  readonly activePage = input(1);
  readonly totalPages = input(1);
  readonly totalEntries = input(0);
  readonly startEntry = input(0);
  readonly endEntry = input(0);
  readonly pageNumbers = input<readonly number[]>([]);

  readonly pageChange = output<number>();

  requestPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.pageChange.emit(page);
    }
  }
}
