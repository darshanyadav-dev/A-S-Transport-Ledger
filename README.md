<<<<<<< HEAD
This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
=======
# A&S Transport Ledger

A mobile-first web application for recording trucking trips, tracking outstanding balances, and creating payment statements.

> The application replaces month-end spreadsheet data entry with a simple trip-by-trip workflow.

---

## Project status

**Current phase:** Milestone 1 — project foundation

The application will be built in small, testable milestones. The first version is for A&S Transport's owner and family. A future version will support multiple drivers and company users.

## The problem

Trip information is currently collected and entered into Excel at the end of the month. This is time-consuming and can lead to missed entries or calculation errors.

This app will let a trip be entered immediately after it finishes, then create downloadable payment statements when payment is received.

## Planned features

- Mobile-friendly trip entry form
- Automatic amount and balance calculations
- Trip list with search and filters
- Unpaid and paid trip tracking
- Payment statements created from selected trips or a date range
- Excel export matching the current business format
- Vehicle, transporter, route, and date records
- Secure sign-in for the owner and family users
- Future support for drivers and multiple company roles

## Core business rules

### Amount

```text
Amount = Weight × Rate
```

### Balance

```text
Balance = Amount − Cash − Diesel + Toll Tax − Unload
```

### Payment handling

- A trip can be either **Unpaid** or **Paid**.
- Partial payments are not allowed in version one.
- A trip becomes paid only when its full balance is included in a payment statement.
- A paid trip cannot be included in another payment statement.
- Payment statements are preserved as accounting records.

## Technology stack

| Area | Technology |
| --- | --- |
| Application framework | Next.js |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Database and sign-in | Supabase |
| Form validation | React Hook Form and Zod |
| Excel export | ExcelJS |
| Unit tests | Vitest |
| End-to-end testing | Playwright |
| Deployment | Vercel |

## Development roadmap

### Milestone 1 — Foundation

- Create the Next.js project
- Confirm the local development environment
- Set up code-quality checks and Git checkpoints
- Build the initial mobile-responsive application shell

### Milestone 2 — Data model and sign-in

- Create the database structure
- Add user authentication
- Define trips, payment statements, vehicles, and transporters

### Milestone 3 — Trip entry

- Build the trip-entry form
- Validate required fields
- Calculate Amount and Balance automatically
- Add calculation tests

### Milestone 4 — Unpaid trips

- Display saved trips
- Add filtering and search
- Show outstanding balances

### Milestone 5 — Payment statements

- Select individual trips or a date range
- Mark selected trips as fully paid
- Preserve payment date and reference details

### Milestone 6 — Excel export

- Generate downloadable Excel statements
- Match the blue-header and yellow-total layout used by the business

### Milestone 7 — Review and deployment

- Test the complete workflow on mobile
- Improve usability and error handling
- Deploy the application for daily use

## Running the project locally

After the project has been created:

```bash
cd as-transport-ledger
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in a browser.

To check code quality:

```bash
npm run lint
```

## Project principles

- Enter each trip once, as soon as it is completed.
- Keep calculations consistent and automatic.
- Preserve paid records for reliable accounting.
- Design for phone use first.
- Build each feature with tests before relying on it.
- Keep the app simple in version one and scalable for future users.

## Future enhancements

- Driver accounts and permissions
- Multiple transport companies
- Receipt uploads
- Vehicle-wise profit reports
- Transporter-wise outstanding reports
- Notifications for pending payments
- Offline trip entry and later synchronization
>>>>>>> b5e943513a69918dd193ec5682f5f38e569f2701
