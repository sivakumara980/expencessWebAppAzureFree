import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { environment } from '../environments/environment';

interface Expense {
  id: number;
  title: string;
  category: string;
  amount: number;
  date: string;
  location: string | null;
  latLong?: string | null;
  latlong?: string | null;
  notes: string | null;
}

interface Coordinates {
  latitude: number;
  longitude: number;
}

interface ExpenseDraft {
  title: string;
  category: string;
  amount: number | null;
  date: string;
  location: string;
  notes: string;
}

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule],
  templateUrl: './expense-dashboard.html',
})
export class ExpenseDashboard implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  expenses: Expense[] = [];
  loading = false;
  saving = false;
  error = '';
  modalError = '';
  modalOpen = false;
  editingId: number | null = null;
  titleFilter = '';
  amountFilter = '';
  startDateFilter = '';
  endDateFilter = '';
  categoryFilter = '';
  currentPage = 1;
  pageSize = 20;
  hasNextPage = false;
  draft: ExpenseDraft = this.emptyDraft();

  async ngOnInit(): Promise<void> {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 2);
    this.startDateFilter = this.toDateInputValue(firstDay);
    this.endDateFilter = this.toDateInputValue(today);
    await this.loadExpenses();
  }

  get categories(): string[] {
    return [...new Set(this.expenses.map((expense) => expense.category))].sort();
  }

  get visibleExpenses(): Expense[] {
    return this.categoryFilter
      ? this.expenses.filter((expense) => expense.category === this.categoryFilter)
      : this.expenses;
  }

  get totalAmount(): number {
    return this.visibleExpenses.reduce((total, expense) => total + expense.amount, 0);
  }

  get averageAmount(): number {
    return this.visibleExpenses.length ? this.totalAmount / this.visibleExpenses.length : 0;
  }

  async loadExpenses(): Promise<void> {
    this.loading = true;
    this.error = '';

    try {
      let expenses = await this.fetchPage(this.currentPage);
      if (expenses.length === 0 && this.currentPage > 1) {
        this.currentPage--;
        expenses = await this.fetchPage(this.currentPage);
        this.hasNextPage = false;
      } else {
        this.hasNextPage = expenses.length === this.pageSize;
      }
      this.expenses = expenses;
    } catch (error) {
      this.error = this.getErrorMessage(error, 'Could not load expenses. Please try again.');
    } finally {
      this.loading = false;
    }
  }

  async applyFilters(): Promise<void> {
    this.currentPage = 1;
    await this.loadExpenses();
  }

  async changePageSize(pageSize: number): Promise<void> {
    this.pageSize = pageSize;
    this.currentPage = 1;
    await this.loadExpenses();
  }

  async previousPage(): Promise<void> {
    if (this.currentPage <= 1 || this.loading) return;
    this.currentPage--;
    await this.loadExpenses();
  }

  async nextPage(): Promise<void> {
    if (!this.hasNextPage || this.loading) return;
    this.currentPage++;
    await this.loadExpenses();
  }

  async resetFilters(): Promise<void> {
    this.titleFilter = '';
    this.amountFilter = '';
    this.startDateFilter = '';
    this.endDateFilter = '';
    this.categoryFilter = '';
    this.currentPage = 1;
    await this.loadExpenses();
  }

  private fetchPage(pageNumber: number): Promise<Expense[]> {
    const hasFilters = this.titleFilter.trim() || this.amountFilter || this.startDateFilter || this.endDateFilter;
    let params = new HttpParams()
      .set('pageNumber', pageNumber)
      .set('pageSize', this.pageSize);

    if (this.titleFilter.trim()) params = params.set('title', this.titleFilter.trim());
    if (this.amountFilter) params = params.set('amount', this.amountFilter);
    if (this.startDateFilter) params = params.set('startDate', this.startDateFilter);
    if (this.endDateFilter) params = params.set('endDate', this.endDateFilter);

    const endpoint = hasFilters ? `${this.apiUrl}/Search` : `${this.apiUrl}/GetAll`;
    return firstValueFrom(this.http.get<Expense[]>(endpoint, { params }));
  }

  openCreate(): void {
    this.editingId = null;
    this.draft = this.emptyDraft();
    this.modalError = '';
    this.modalOpen = true;
  }

  openEdit(expense: Expense): void {
    this.editingId = expense.id;
    this.draft = {
      title: expense.title,
      category: expense.category,
      amount: expense.amount,
      date: this.toDateTimeInputValue(expense.date),
      location: expense.latLong ?? expense.latlong ?? expense.location ?? '',
      notes: expense.notes ?? '',
    };
    this.modalError = '';
    this.modalOpen = true;
  }

  closeModal(): void {
    this.modalOpen = false;
    this.modalError = '';
  }

  async saveExpense(): Promise<void> {
    if (this.draft.amount === null || this.draft.amount < 0.01 || this.draft.amount > 999999.99) {
      this.modalError = 'Enter an amount between 0.01 and 999,999.99.';
      return;
    }

    const date = new Date(this.draft.date);
    if (!this.draft.date || Number.isNaN(date.getTime())) {
      this.modalError = 'Select a valid date and time.';
      return;
    }

    const expense: Expense = {
      id: this.editingId ?? 0,
      title: this.draft.title.trim(),
      category: this.draft.category.trim(),
      amount: Number(this.draft.amount),
      date: this.draft.date,
      location: this.draft.location.trim(),
      notes: this.draft.notes.trim() || null,
    };

    this.saving = true;
    this.modalError = '';
    try {
      if (this.editingId === null) {
        await firstValueFrom(this.http.post<Expense>(this.apiUrl, expense));
        this.currentPage = 1;
      } else {
        await firstValueFrom(this.http.put(`${this.apiUrl}/${this.editingId}`, expense));
      }
      this.modalOpen = false;
      await this.loadExpenses();
    } catch (error) {
      this.modalError = this.getErrorMessage(error, 'Could not save this expense. Please try again.');
    } finally {
      this.saving = false;
    }
  }

  async deleteExpense(expense: Expense): Promise<void> {
    if (!window.confirm(`Delete “${expense.title}”?`)) return;

    this.error = '';
    try {
      await firstValueFrom(this.http.delete(`${this.apiUrl}/${expense.id}`));
      await this.loadExpenses();
    } catch (error) {
      this.error = this.getErrorMessage(error, 'Could not delete this expense. Please try again.');
    }
  }

  private parseCoordinates(value: string | null | undefined): Coordinates | null {
    if (!value) return null;

    const parts = value.split(',');
    if (parts.length !== 2) return null;

    const latitude = Number(parts[0].trim());
    const longitude = Number(parts[1].trim());
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) return null;

    return { latitude, longitude };
  }

  getGoogleMapsUrl(value: string | null | undefined): string | null {
    const coordinates = this.parseCoordinates(value);
    if (!coordinates) return null;

    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${coordinates.latitude},${coordinates.longitude}`)}`;
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
  }

  formatDate(value: string | null | undefined): string {
    if (!value?.trim()) return '—';

    const dateValue = value.trim();
    const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(dateValue) ? `${dateValue}T00:00:00` : dateValue);
    if (Number.isNaN(date.getTime())) return '—';

    return new Intl.DateTimeFormat('en-IN', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
  }

  private emptyDraft(): ExpenseDraft {
    return {
      title: '',
      category: '',
      amount: null,
      date: this.toDateTimeInputValue(new Date().toISOString()),
      location: '',
      notes: '',
    };
  }

  private toDateInputValue(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }

  private toDateTimeInputValue(value: string): string {
    const dateValue = value.trim();
    const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(dateValue) ? `${dateValue}T00:00:00` : dateValue);
    if (Number.isNaN(date.getTime())) return '';

    const pad = (part: number) => String(part).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  private getErrorMessage(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return 'Cannot reach the API. Check the API is online and allows this site in its CORS settings.';
      }
      if (typeof error.error === 'string' && error.error.trim()) return error.error;
      if (error.error && typeof error.error === 'object') {
        const detail = error.error.detail ?? error.error.title;
        if (typeof detail === 'string' && detail.trim()) return detail;
      }
      return `${fallback} (HTTP ${error.status})`;
    }
    return fallback;
  }
}
