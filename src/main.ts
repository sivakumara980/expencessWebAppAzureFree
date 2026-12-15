import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { ExpenseDashboard } from './app/expense-dashboard';

bootstrapApplication(ExpenseDashboard, appConfig)
  .catch((err) => console.error(err));
