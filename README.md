# ExpenseTrackerAngular

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 20.3.15.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Expense API

The dashboard uses the Azure Expenses API for listing, searching, creating, updating, and deleting expenses. The API base URL is configured in `src/app/expense-dashboard.ts`.

For local development, allow `http://localhost:4200` in the API App Service CORS settings. For the deployed dashboard, allow this exact origin in the API App Service's **API > CORS** settings:

```text
https://expencesswebappazurefree-3782b1ba-adc4c4gvh6gthsad.centralindia-01.azurewebsites.net
```

The API currently returns no `Access-Control-Allow-Origin` header for the deployed dashboard origin, so browser API requests will remain blocked until that origin is allowed.
