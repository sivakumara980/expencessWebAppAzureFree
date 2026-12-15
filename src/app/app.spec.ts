import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ExpenseDashboard } from './expense-dashboard';

describe('ExpenseDashboard', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExpenseDashboard],
      providers: [provideHttpClient()],
    }).compileComponents();
  });

  it('starts with an empty monthly total', () => {
    const fixture = TestBed.createComponent(ExpenseDashboard);
    expect(fixture.componentInstance.monthlyTotal).toBe(0);
    expect(fixture.componentInstance.monthExpenses).toEqual([]);
  });
});
