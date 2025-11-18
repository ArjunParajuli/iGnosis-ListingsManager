# React Coding Exercise — Listings Manager

Thank you for your interest in joining the **iGnosis Tech Engineering Team**.  
This repository contains a coding exercise used in our recruitment process for frontend engineering roles.

Please complete the exercise below, upload your code to a **personal GitHub repository**, and share the link with us.  

⚠️ **Important:** Please **do not fork this repository**. Forks on GitHub are public and may expose your solution to other candidates.  
Instead, download or clone the repo locally, then push your solution to a new repository in your own account.

---

## Prerequisites

- **Node.js v22.x** (repo ships with `.nvmrc`, run `nvm use`)  
- **Yarn**

---

## Getting Started

~~~bash
nvm use
yarn install
# one-time setup for MSW
npx msw init public --save
yarn dev
~~~

Open http://localhost:5173 in your browser.

> Note: Navigating directly to `/products?...` in the address bar will return the SPA’s HTML.  
> Use DevTools → Network → Fetch/XHR (or `fetch('/products')` in the console) to view the mocked JSON responses.

---

## 📌 Coding Exercise

You will build a small **Listings Manager** for products (think simple marketplace admin).  
A minimal API is mocked using **MSW** so the app runs offline and tests are deterministic.

The list and toolbar are intentionally unimplemented. Build the structure and styling you think is appropriate.

When the starter runs, you’ll see placeholder notes on the Products and Details pages. Replace them as you implement the UI and data flow.


### Timebox

Please spend **no more than 3–4 hours** on this exercise.  
Focus on the **core requirements first**. We are more interested in how you approach the problem than in feature completeness.  

Completing all core requirements is considered a strong submission.

---

### 🎯 Core Requirements

- **Product List**
  - Display a **paginated list** of products.
  - Each product shows: name, price, category, and stock status.
  - Sorting (by price, name, etc.)
- **Product Details**
  - Allow users to view details of a product on a separate route (or modal).
- **Search & Filter**
  - Provide search by product name.
  - Allow filtering by category.
- **States**
  - Handle loading, empty, and error states gracefully.
- **Accessibility**
  - Implement search, filter, and pagination controls with accessible markup (labels, roles, keyboard navigation).

👉 The structure for the toolbar (search, filter, sort) is **intentionally not provided** — please design and implement this yourself (you may use component libraries).

---

## 🔗 API (Mocked with MSW)

The mock server provides these endpoints:

- `GET /products?query=&category=&page=1&limit=10`  
- `GET /products/:id`  

Seed data is in `src/mocks/data/products.json`.  
You can adjust mock behavior in `src/mocks/handlers.ts`.

---

## ✅ What We Evaluate

- **Code quality & structure** — components, hooks, state management, TypeScript hygiene  
- **UX & product thinking** — sensible defaults, empty/loading/error states, responsiveness, accessibility  
- **UI skills** — how you design and implement the search/filter/sorting controls without a prebuilt scaffold  
- **Testing** — provide at least a couple of meaningful tests that demonstrate your testing approach  
- **Communication** — notes in your README about design decisions, trade-offs, and what you’d do with more time  

---

## 📤 Submission Instructions

1. Complete the exercise.  
2. Push your solution to a **personal GitHub repo** (do not fork this one).  
3. Share the repository link through the Google Form (please check your email)

---

## 📝 Implementation Notes

### Design Decisions

**Architecture & Structure:**
- Separated API utilities (`src/utils/api.ts`) from components for better testability and reusability
- Used feature-based folder structure (`src/features/products/`) to organize related components, styles, and tests
- Implemented client-side sorting for better UX (API handles filtering and pagination)
- Used URL search params to persist filter/search/sort state, enabling bookmarking and sharing

**UI/UX Decisions:**
- **Toolbar Design**: Horizontal layout with grouped controls (search, filter, sort) for easy discovery and use
- **Product Cards**: Grid layout with hover effects and clear visual hierarchy (name, stock badge, category, price)
- **Responsive Design**: Mobile-first approach with single-column layout on smaller screens
- **Loading States**: Clear indicators during data fetching
- **Empty States**: Helpful messaging with actions to clear filters when no results
- **Error States**: User-friendly error messages with retry functionality

**Accessibility:**
- All form controls have proper `aria-label` attributes
- Used semantic HTML (`article`, `nav`, `section`, `dl/dt/dd`)
- Keyboard navigation support for all interactive elements
- Visual focus indicators with proper contrast
- Screen reader friendly with `aria-live` regions for dynamic content
- Visually hidden labels for icon-only buttons

**State Management:**
- Used React hooks (`useState`, `useEffect`) with URL params for state synchronization
- Leveraged React Router's `useSearchParams` for query parameter management
- Simple, predictable data flow without external state management libraries

### Trade-offs

1. **Client-side Sorting**: Chose to implement sorting on the client side after API fetch, as the mock API doesn't support it. In production, this would be better handled server-side for performance with large datasets.

2. **Category List Fetching**: The category dropdown fetches all products once to extract unique categories. A real API would have a `/categories` endpoint.

3. **No Debouncing**: Search input doesn't have debouncing - in production, this would reduce API calls during typing.

4. **CSS-only Styling**: Used vanilla CSS instead of a CSS-in-JS solution or component library for simplicity and to demonstrate raw CSS skills. A library like Tailwind or styled-components would speed up development.

5. **Basic Error Handling**: Error handling is functional but could be more granular (network errors, timeout errors, etc.).

### What I'd Do With More Time

1. **Performance Optimizations:**
   - Implement debouncing for search input (300ms delay)
   - Add virtualization for large product lists
   - Implement React Query or SWR for better caching and request management
   - Add service worker for offline support

2. **Enhanced Features:**
   - Bulk actions (select multiple products)
   - Advanced filters (price range, stock status)
   - Saved filters/presets
   - Export functionality (CSV, JSON)
   - Product image placeholders/gallery

3. **Better Testing:**
   - Integration tests for complete user flows
   - E2E tests with Playwright or Cypress
   - Visual regression tests
   - Performance tests
   - More edge case coverage

4. **UX Improvements:**
   - Skeleton loaders instead of simple "Loading..." text
   - Smooth transitions and animations
   - Toast notifications for actions
   - Confirmation dialogs for destructive actions
   - Keyboard shortcuts (e.g., `/` to focus search)

5. **Code Quality:**
   - Add ESLint configuration with stricter rules
   - Prettier for consistent formatting
   - Storybook for component documentation
   - More granular TypeScript types
   - Custom hooks for reusable logic (`useProducts`, `useFilters`)

6. **Accessibility Enhancements:**
   - Full keyboard navigation testing
   - Screen reader testing with actual assistive technologies
   - High contrast mode support
   - Reduced motion preferences

---