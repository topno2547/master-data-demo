import { Component, computed, input, output } from "@angular/core";

export type SharedInputType =
  | "email"
  | "number"
  | "password"
  | "search"
  | "tel"
  | "text"
  | "url";

@Component({
  selector: "app-shared-input",
  standalone: true,
  templateUrl: "./input.html",
  styleUrl: "./input.css",
})
export class SharedInput {
  readonly inputId = input.required<string>();
  readonly name = input("");
  readonly label = input("");
  readonly value = input("");
  readonly placeholder = input("");
  readonly type = input<SharedInputType>("text");
  readonly disabled = input(false);
  readonly required = input(false);
  readonly maxLength = input<number | null>(null);
  readonly error = input("");
  readonly hint = input("");
  readonly ariaLabel = input("");
  readonly ariaDescribedBy = input("");
  readonly autoFocus = input(false);

  readonly valueChange = output<string>();

  protected readonly feedbackId = computed(
    () => `${this.inputId()}-feedback`,
  );

  protected readonly describedBy = computed(() => {
    if (this.ariaDescribedBy()) {
      return this.ariaDescribedBy();
    }

    return this.error() || this.hint() ? this.feedbackId() : null;
  });

  onInput(event: Event): void {
    const element = event.target as HTMLInputElement;
    this.valueChange.emit(element.value);
  }
}
