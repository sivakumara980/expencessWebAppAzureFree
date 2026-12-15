import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';

interface Expense { id: number; title: string; category: string; amount: number; date: string; notes?: string | null }
interface ExpenseDraft { title: string; category: string; amount: number | null; date: string; notes: string }
const localDate = (): string => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

@Component({ selector: 'app-root', imports: [CommonModule, FormsModule], templateUrl: './expense-dashboard.html' })
export class ExpenseDashboard implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://localhost:44316/api/expenses';
  readonly categories = ['Food', 'Transport', 'Shopping', 'Bills', 'Health', 'Entertainment', 'Subscriptions', 'Other'];
  readonly todayDate = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date());
  expenses: Expense[] = [];
  selectedMonth = localDate().slice(0, 7);
  search = '';
  categoryFilter = 'All categories';
  loading = true;
  modalOpen = false;
  editingId: number | null = null;
  error = '';
  draft: ExpenseDraft = this.emptyDraft();

  async ngOnInit(): Promise<void> { await this.loadExpenses(); }
  get monthExpenses(): Expense[] { return this.expenses.filter(expense => expense.date.startsWith(this.selectedMonth)); }
  get visibleExpenses(): Expense[] {
    const query = this.search.trim().toLowerCase();
    return this.monthExpenses.filter(expense => (this.categoryFilter === 'All categories' || expense.category === this.categoryFilter) && (!query || `${expense.title} ${expense.category} ${expense.notes ?? ''}`.toLowerCase().includes(query)));
  }
  get monthlyTotal(): number { return this.monthExpenses.reduce((total, expense) => total + expense.amount, 0); }
  get averageExpense(): number { return this.monthExpenses.length ? this.monthlyTotal / this.monthExpenses.length : 0; }
  get categoryTotals(): { name: string; total: number }[] {
    const totals = new Map<string, number>();
    for (const expense of this.monthExpenses) totals.set(expense.category, (totals.get(expense.category) ?? 0) + expense.amount);
    return [...totals].map(([name, total]) => ({ name, total })).sort((a, b) => b.total - a.total).slice(0, 5);
  }
  get monthLabel(): string {
    const [year, month] = this.selectedMonth.split('-').map(Number);
    return new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(year, month - 1, 1)));
  }
  formatCurrency(amount: number): string { return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount); }
  formatDate(value: string): string { return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`)); }
  categoryShare(amount: number): number { return this.monthlyTotal ? Math.max(3, (amount / this.monthlyTotal) * 100) : 0; }
  categoryIcon(category: string): string { return ({ Food: '◒', Transport: '↗', Shopping: '◇', Bills: '▤', Health: '+', Entertainment: '♫', Subscriptions: '↻', Other: '✦' } as Record<string, string>)[category] ?? '✦'; }
  categoryClass(category: string): string { return category.toLowerCase().replaceAll(' ', '-'); }
  changeMonth(offset: number): void {
    const [year, month] = this.selectedMonth.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1 + offset, 1));
    this.selectedMonth = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
  }
  openCreate(): void { this.editingId = null; this.draft = this.emptyDraft(); this.error = ''; this.modalOpen = true; }
  openEdit(expense: Expense): void {
    this.editingId = expense.id;
    this.draft = { title: expense.title, category: expense.category, amount: expense.amount, date: expense.date, notes: expense.notes ?? '' };
    this.error = ''; this.modalOpen = true;
  }
  closeModal(): void { this.modalOpen = false; this.error = ''; }
  async saveExpense(): Promise<void> {
    if (this.draft.amount === null || this.draft.amount <= 0) return;
    this.error = '';
    const payload = { ...this.draft, amount: Number(this.draft.amount), notes: this.draft.notes.trim() || null };
    try {
      if (this.editingId === null) await firstValueFrom(this.http.post<Expense>(this.apiUrl, payload));
      else await firstValueFrom(this.http.put(`${this.apiUrl}/${this.editingId}`, { ...payload, id: this.editingId }));
      this.modalOpen = false; await this.loadExpenses();
    } catch { this.error = 'Could not save this expense. Check that the API is running and try again.'; }
  }
  async deleteExpense(expense: Expense): Promise<void> {
    if (!window.confirm(`Delete “${expense.title}”?`)) return;
    this.error = '';
    try { await firstValueFrom(this.http.delete(`${this.apiUrl}/${expense.id}`)); await this.loadExpenses(); }
    catch { this.error = 'Could not delete this expense. Please try again.'; }
  }
  private async loadExpenses(): Promise<void> {
    this.loading = true; this.error = '';
    try { this.expenses = await firstValueFrom(this.http.get<Expense[]>(this.apiUrl)); }
    catch { this.error = 'Unable to reach the API. Start ExpenseTracker.Api and refresh this page.'; }
    finally { this.loading = false; }
  }
  private emptyDraft(): ExpenseDraft { return { title: '', category: 'Food', amount: null, date: localDate(), notes: '' }; }
}
