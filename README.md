# travel-erp-demo

Frontend demo for a travel operations ERP system built for travel agencies that need to coordinate tours, bookings, rooms, drivers, vehicles, and departure scheduling.

This repository is prepared as an interview-safe demo version:
- company-specific branding has been removed
- the app can run entirely with mock data
- the frontend can be deployed to AWS Amplify without a backend or database

## What This Demo Shows

- Tour operations dashboard
- Booking, group, product, driver, room, and user management screens
- Product calendar and tour operations views
- Mock login flow with demo accounts
- Amplify-friendly frontend deployment path

## Demo Focus

The most business-specific screen in this demo is the **Tour Operations** page. It is designed to visualize how join-in tours can be grouped into departures based on:

- fixed departure days
- package composition
- passenger counts
- exception cases such as low-pax departures

For the interview version, this page currently prioritizes **stability and clarity** over full drag-and-drop scheduling complexity.

## Tech Stack

- Next.js 15
- React 19
- Apollo Client
- TypeScript
- Tailwind CSS
- FullCalendar

## Demo Accounts

When mock mode is enabled, the login screen shows prefilled demo accounts:

- `admin@example.com` / `demo123`
- `agent@example.com` / `demo123`
- `driver@example.com` / `demo123`

## Running Locally

### Prerequisites

- Node.js 20 recommended
- npm

### Start the app in mock mode

```bash
npm install
NEXT_PUBLIC_USE_MOCK_DATA=true npm run dev
```

Then open:

```text
http://localhost:3000
```

## Mock Mode

This repository supports a frontend-only demo mode for interviews and product walkthroughs.

Enable it with:

```env
NEXT_PUBLIC_USE_MOCK_DATA=true
```

When mock mode is enabled:

- Apollo queries are resolved locally
- no GraphQL backend is required
- no database is required
- CRUD actions are non-persistent
- the login page shows demo credentials
- the UI displays a mock-mode badge

Mock data lives in:

- [src/lib/mockData.ts](./src/lib/mockData.ts)
- [src/lib/mockGraphql.ts](./src/lib/mockGraphql.ts)

## AWS Amplify Deployment

This frontend is set up to deploy directly to AWS Amplify.

### Required environment variable

```env
NEXT_PUBLIC_USE_MOCK_DATA=true
```

### Build configuration

Amplify can use the included [amplify.yml](./amplify.yml):

```yaml
version: 1
frontend:
  phases:
    preBuild:
      commands:
        - nvm use 20
        - npm ci
    build:
      commands:
        - npm run build
  artifacts:
    baseDirectory: .next
    files:
      - '**/*'
  cache:
    paths:
      - node_modules/**/*
```

## Project Structure

```text
src/
  app/
    login/
    bookings/
    groups/
    products/
    drivers/
    rooms/
    users/
    product-calendar/
    tour-operations/
  components/
    layout/
    forms/
    ui/
  lib/
    apollo-client.ts
    graphql.ts
    mockData.ts
    mockGraphql.ts
  types/
```

## Key Pages

- `/login` - demo login with mock accounts
- `/` - dashboard
- `/bookings` - booking list and management
- `/groups` - group/customer records
- `/products` - tour products and package definitions
- `/product-calendar` - product-oriented calendar view
- `/tour-operations` - departure planning and itinerary overview

## Notes And Tradeoffs

- This repo is a frontend demo slice, not the full production system.
- Mock mode is intended for presentation and UI review, not persistence testing.
- Production backend integration would typically be handled through GraphQL with a real endpoint provided via environment variables.
- The repository currently ignores pre-existing lint and type baselines during production build so the Amplify demo can ship cleanly.

## Future Improvements

- Reintroduce richer drag-and-drop scheduling in the tour operations view
- Persist scheduling decisions to a backend service
- Add resource conflict visualization for vehicles, guides, and rooms
- Expand role-based access behaviors for demo users
