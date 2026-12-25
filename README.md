# Aznaoure Art - Frontend

**Your Story in a Piece of Jewelry.**

TypeScript/React.js frontend for Aznaoure Art, an Armenian heritage jewelry brand.  
Live website: [www.aznaoure.com](https://www.aznaoure.com).  
Backend repo: `aznaoure-backend`.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 + TypeScript, built with Vite |
| Styling | Tailwind CSS + shadcn/ui (Radix UI primitives) |
| Routing | React Router v6 |
| Animation | Framer Motion |
| Forms & Validation | React Hook Form |
| Data Fetching / Caching | TanStack Query (React Query) |
| Internationalization | i18next + react-i18next (Armenian + English) |
| SEO | react-helmet-async |
| Authentication | JWT with refresh tokens + Google OAuth |
| Notifications | Sonner and Radix-based UI toasts |
| Testing | Vitest + Testing Library |
| Hosting | Vercel |

The frontend consumes a separate backend API. Configure `VITE_API_URL` to point to that service.

## Getting Started

### Prerequisites

- Node.js 18+
- npm
- A running backend API

### Installation

```bash
git clone https://github.com/innaaznauryan/aznaoure-frontend.git
cd aznaoure-frontend
npm install
```

### Environment Variables
Create an `.env` file in the project root, using the configs below as a reference:

```env
VITE_CLIENT_URL=http://localhost:8080
VITE_API_URL=http://localhost:8000
VITE_FORMSPREE_ENDPOINT=https://formspree.io/f/xxxxxxxx
VITE_GOOGLE_CLIENT_ID=xxxx...apps.googleusercontent.com
```

| Variable | Purpose |
|---|---|
| `VITE_CLIENT_URL` | Public frontend origin used for canonical URLs and Open Graph image URLs |
| `VITE_API_URL` | Backend base URL used by API requests and media URLs |
| `VITE_FORMSPREE_ENDPOINT` | Formspree endpoint used by the contact form |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth web application client ID |

Do not prefix secret Formspree keys or backend credentials in committed files. Only `VITE_` variables explicitly required by the browser belong in this table.

### Run Locally

```bash
npm run dev
```

The app runs on `http://localhost:8080` by default and expects the backend API to be reachable at `VITE_API_URL`.

## Core Features

- Email/password authentication and Google OAuth sign-in
- Access and refresh-token handling
- Protected cart, checkout, and profile routes
- Product browsing, filtering, collections, product details, and pagination
- Persistent cart and favorites
- Address management and order history
- English and Armenian localization
- Contact form submission through Formspree
- Dynamic page titles, descriptions, canonical URLs, Open Graph metadata, and noindex metadata

The cart and checkout workflows are protected for authenticated users:

- The cart supports quantity updates, item removal, stock validation, subtotal, shipping, and total calculations.
- Checkout validates current availability before order submission.
- The checkout form collects contact details and accepts a saved address or a manually entered shipping address.
- Order confirmation displays the items, totals, shipping address, delivery estimate, and a link to order history.

## Terms and Privacy Policies

The frontend provides localized legal pages at:

- `/terms-and-conditions` - Terms and Conditions
- `/privacy-policy` - Privacy Policy

Policy content is loaded from Markdown files in `public/policies`:

- `terms-en.md` and `terms-hy.md`
- `privacy-en.md` and `privacy-hy.md`

## Deployment

The app is deployed on **Vercel**, connected to both the `dev` and `main` branches for automatic preview and production deployments respectively.
