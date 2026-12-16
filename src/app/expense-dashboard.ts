import { Component } from '@angular/core';

interface Expense {
  id: number;
  description: string;
  category: string;
  date: string;
  amount: number;
}

@Component({
  selector: 'app-root',
  templateUrl: './expense-dashboard.html',
})
export class ExpenseDashboard {
  readonly expenses: Expense[] = [
    { id: 1, description: 'Office supplies', category: 'Office', date: '2026-12-01', amount: 124.5 },
    { id: 2, description: 'Internet bill', category: 'Utilities', date: '2026-12-02', amount: 79.99 },
    { id: 3, description: 'Team lunch', category: 'Meals', date: '2026-12-03', amount: 215.3 },
    { id: 4, description: 'Taxi fare', category: 'Travel', date: '2026-12-04', amount: 38.75 },
    { id: 5, description: 'Software subscription', category: 'Software', date: '2026-12-05', amount: 49 },
    { id: 6, description: 'Hotel booking', category: 'Travel', date: '2026-12-07', amount: 680 },
    { id: 7, description: 'Client dinner', category: 'Meals', date: '2026-12-08', amount: 186.4 },
    { id: 8, description: 'Electricity bill', category: 'Utilities', date: '2026-12-09', amount: 112.25 },
    { id: 9, description: 'Printer ink', category: 'Office', date: '2026-12-10', amount: 67.8 },
    { id: 10, description: 'Conference ticket', category: 'Events', date: '2026-12-12', amount: 350 },
  ];

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  }

  formatDate(value: string): string {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(`${value}T00:00:00Z`));
  }
}
