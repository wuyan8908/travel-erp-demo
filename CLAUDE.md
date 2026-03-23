# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### Essential Commands
- `npm run dev` - Start Next.js development server with Turbopack (fast refresh)
- `npm run build` - Build production-ready application with Turbopack
- `npm start` - Run production build locally
- `npm run lint` - Run ESLint for code quality checks
- `npm test` - Run Jest test suite
- `npm run test:watch` - Run tests in watch mode during development
- `npm run test:coverage` - Generate test coverage reports

### Testing Commands
- Run specific test file: `npm test -- __tests__/components/forms/UserForm.test.tsx`
- Run tests matching pattern: `npm test -- --testNamePattern="should render"`

## Architecture Overview

This is a **Next.js 15 frontend** for a travel ERP system built with:
- **React 19** with TypeScript
- **Apollo Client** for GraphQL state management
- **Tailwind CSS 4** for styling
- **FullCalendar** for interactive calendar views
- **Lucide React** for consistent iconography

### Key Architecture Patterns

**Next.js App Router Structure** (`src/app/`):
- Uses Next.js 15 App Router with file-based routing
- Each route is a `page.tsx` file in its directory
- `layout.tsx` provides the root layout with ApolloWrapper
- Routes: `/`, `/login`, `/calendar`, `/bookings`, `/groups`, `/drivers`, `/rooms`, `/users`, `/settings`

**GraphQL Integration** (`src/lib/`):
- `apollo-client.ts` - Apollo Client setup with JWT authentication
- `graphql.ts` - All GraphQL queries and mutations organized by entity
- Uses `cache-and-network` fetch policy for real-time data
- Automatic Bearer token injection from localStorage

**Component Architecture** (`src/components/`):
- **Layout Components**: `MainLayout`, `Sidebar`, `TopBar` for consistent shell
- **Form Components**: Dedicated forms for each entity (`UserForm`, `BookingForm`, etc.)
- **UI Components**: Reusable `Modal`, `ConfirmDialog` components
- **Feature Components**: `Dashboard`, `Calendar` for complex functionality

**Type Safety** (`src/types/`):
- Complete TypeScript interfaces matching GraphQL schema
- `User`, `Driver`, `Group`, `Room`, `Booking` entities
- `UserRole`, `BookingStatus` enums
- `CalendarEvent` for FullCalendar integration

### State Management Strategy
- **Apollo Client** handles all server state and caching
- **Local state** via React useState/useEffect for UI interactions
- **Authentication state** stored in localStorage (token-based)
- No additional state management library needed

### Key GraphQL Patterns
- **Availability Queries**: `GET_AVAILABLE_DRIVERS`, `GET_AVAILABLE_ROOMS` for booking conflicts
- **Date Range Queries**: `GET_BOOKINGS_BY_DATE_RANGE` for calendar views
- **Nested Data**: Bookings include related `group`, `driver`, `room` data
- **Optimistic Updates**: Apollo Client handles optimistic UI updates

### Testing Setup
- **Jest** with Next.js integration (`next/jest`)
- **Testing Library** for component testing
- **jsdom** environment for DOM testing
- **Mock Data**: Centralized in `__tests__/utils/mockData.ts`
- **Test Utils**: Custom render functions in `__tests__/utils/testUtils.tsx`

### Styling Architecture
- **Tailwind CSS 4** with utility-first approach
- **Responsive design** with mobile-first breakpoints
- **Color scheme**: Gray-based with blue accents for actions
- **Typography**: Geist Sans as primary font

### Calendar Integration
- **FullCalendar** with React wrapper for booking visualization
- **Color coding** by booking status (pending, confirmed, completed, cancelled)
- **Interactive events** with booking details in popups
- **Multiple views**: month, week, day supported

### Authentication Flow
1. Login page collects credentials
2. GraphQL LOGIN mutation returns JWT + user data
3. Token stored in localStorage
4. Apollo Client automatically includes Bearer token
5. MainLayout manages user state across the app