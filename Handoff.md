Wearly Frontend Handoff

Repository: wearly-web

Overview

Wearly Web is the main user interface for Wearly, a modern POS and retail management platform for clothing stores.

The frontend must provide an excellent experience on:

* iPad Safari (primary target)
* Chrome
* Edge
* Mac Safari

The application should feel close to a native iPad application.

⸻

Product Vision

Wearly should become:

The operating system for small and medium clothing stores.

The frontend should prioritize:

1. Fast checkout experience.
2. Simple inventory management.
3. Flexible promotion creation.
4. Excellent iPad UX.
5. Responsive design.

⸻

Tech Stack

Framework

* React 19
* TypeScript
* Vite

⸻

Routing

Use:

* TanStack Router

Requirements:

* File based routing
* Route loaders where appropriate
* Protected routes

⸻

Server State

Use:

* TanStack Query

Server state belongs here.

Do NOT store API results in Zustand.

⸻

Client State

Use:

* Zustand

Only for:

* Shopping cart
* Session state
* UI preferences
* Selected store
* Temporary checkout state

⸻

Forms

Use:

* React Hook Form
* Zod

Validation must be shared with backend DTOs when possible.

⸻

Styling

Use:

* TailwindCSS v4

Principles:

* Mobile first
* Large touch targets
* Minimalistic
* High contrast
* Consistent spacing

⸻

Components

Use:

* ShadCN UI

Additional:

* Lucide React for icons
* TanStack Table
* Recharts

⸻

UI Inspiration

The UI should take inspiration from:

* Square POS
* Shopify POS
* Stripe Dashboard
* Linear
* Apple Store app

Characteristics:

* Minimal
* Fast
* Touch friendly
* Modern
* Responsive

⸻

Folder Structure

src/
api/
auth/
catalog/
inventory/
sales/
promotions/
customers/
reports/
components/
layouts/
router/
hooks/
stores/
lib/
styles/
main.tsx

⸻

API Layer

Organize API calls by domain.

Example:

api/
catalog/
catalog.api.ts
catalog.types.ts
catalog.queries.ts
catalog.mutations.ts
sales/
sales.api.ts
sales.types.ts
sales.queries.ts
sales.mutations.ts

⸻

Authentication

Use Cognito JWTs.

Capabilities:

* Login
* Logout
* Session refresh
* Role-based access

Roles:

ADMIN
MANAGER
CASHIER

⸻

Main Layout

Desktop:

┌──────────────────────────────────────────┐
│ Header                                   │
├───────────────┬──────────────────────────┤
│ Sidebar       │ Main Content             │
│               │                          │
│ Dashboard     │                          │
│ Catalog       │                          │
│ Inventory     │                          │
│ Sales         │                          │
│ Promotions    │                          │
│ Customers     │                          │
│ Reports       │                          │
│ Settings      │                          │
│               │                          │
└───────────────┴──────────────────────────┘

⸻

iPad Layout

Primary target.

Requirements:

* Sidebar collapsible.
* Large buttons.
* Touch-first interactions.
* Cart visible during checkout.
* Swipe gestures optional.

⸻

Routes

/
/login
/dashboard
/catalog
/catalog/products
/catalog/products/:id
/catalog/products/new
/inventory
/inventory/movements
/sales
/sales/:id
/promotions
/promotions/new
/customers
/customers/:id
/reports
/settings

⸻

Dashboard

Widgets:

Sales

* Sales today
* Sales this week
* Sales this month

⸻

Inventory

* Low stock products
* Out of stock products

⸻

Products

* Best sellers
* Worst sellers

⸻

Promotions

* Active promotions
* Promotions ending soon

⸻

Catalog Module

Features:

Product List

Capabilities:

* Search
* Filters
* Pagination
* Sorting

Filters:

* Category
* Brand
* Active
* Low stock

⸻

Product Detail

Display:

* Name
* Description
* Category
* Brand
* Variants
* Images

Actions:

* Edit
* Activate / deactivate
* Add variants

⸻

Variant Management

Each variant has:

* SKU
* Barcode
* Size
* Color
* Price
* Cost
* Stock

Examples:

Basic T-Shirt
S / White
M / White
L / White
M / Black

⸻

Inventory Module

Features:

Inventory Overview

Display:

* Current stock
* Minimum stock
* Low stock indicators

⸻

Inventory Movements

Display:

* Type
* Quantity
* Previous stock
* New stock
* Timestamp

Types:

SALE
PURCHASE
MANUAL_ADJUSTMENT
RETURN
TRANSFER

⸻

Manual Adjustment

Manager/Admin only.

⸻

POS Module

This is the most important module.

The checkout process must be extremely fast.

Goal:

Complete a sale in under 15 seconds.

⸻

POS Layout

Desktop:

┌────────────────────┬────────────────────┐
│ Products           │ Cart               │
│                    │                    │
│ Search             │ Items              │
│ Categories         │ Promotions         │
│ Product grid       │ Discounts          │
│                    │ Totals             │
│                    │ Payment            │
└────────────────────┴────────────────────┘

⸻

POS Features

Product Search

Search by:

* Name
* SKU
* Barcode

⸻

Cart

Capabilities:

* Add products
* Remove products
* Modify quantity
* Manual discount (manager only)
* Clear cart

⸻

Promotions

Promotions are applied automatically.

The frontend only displays:

* Applied promotions
* Savings
* Final totals

Promotion logic lives in backend.

⸻

Payment

Methods:

CASH
CARD
TRANSFER

⸻

Receipt

Display:

* Items
* Discounts
* Promotions
* Taxes
* Totals

Future:

* Print receipt
* Email receipt
* WhatsApp receipt

⸻

Promotions Module

Store owners can create promotions.

Supported types:

Fixed Combo

Example:

2 shirts for $499

⸻

Mixed Combo

Example:

Shirt + Pants = $799

⸻

Percentage Discount

Example:

20% off jackets

⸻

Buy X Get Y

Example:

Buy 3
Get 1 at 50%

⸻

Promotion Builder

Create a visual rule builder.

Fields:

* Name
* Description
* Promotion type
* Conditions
* Actions
* Start date
* End date
* Priority
* Active

⸻

Customers Module

Capabilities:

* Customer list
* Search customers
* Customer details
* Purchase history

Display:

* Name
* Phone
* Email
* Birthday
* Total purchases

Future:

* Loyalty points
* Rewards
* Birthday promotions

⸻

Reports Module

Sales Reports

Charts:

* Daily sales
* Weekly sales
* Monthly sales

⸻

Inventory Reports

* Low stock
* Inventory valuation
* Out of stock

⸻

Product Reports

* Best sellers
* Worst sellers

⸻

Promotions Reports

* Most used promotions
* Revenue generated by promotions

⸻

Zustand Stores

Allowed stores:

session.store.ts
cart.store.ts
ui.store.ts
store-selector.store.ts

Avoid:

* catalog.store.ts
* inventory.store.ts
* customers.store.ts

Those belong in TanStack Query.

⸻

Error Handling

Requirements:

* Toast notifications
* Error boundaries
* Empty states
* Loading skeletons
* Retry actions

Never show raw API errors.

⸻

Accessibility

Requirements:

* Keyboard navigation
* ARIA labels
* High contrast
* Large touch targets
* Responsive layouts

⸻

Responsive Targets

Desktop

Full dashboard.

⸻

iPad Landscape

Primary target.

Sidebar visible.

Cart always accessible.

⸻

iPad Portrait

Sidebar collapsible.

Cart as slide-over panel.

⸻

MVP Priority

Authentication

Catalog

Inventory

POS

Promotions

Customers

Reports

⸻

UX Goals

The cashier should be able to:

* Search a product
* Add it to cart
* Apply promotions automatically
* Charge the customer
* Complete checkout

In under 15 seconds.

The store owner should be able to:

* Add products
* Adjust inventory
* Create promotions
* View reports

Without training or technical knowledge.

⸻

Design Principles

* Speed over complexity.
* Touch-first experience.
* Promotion engine is a differentiator.
* Mobile-first responsive design.
* Backend owns business logic.
* Frontend focuses on usability and speed.

The frontend should feel as polished and simple as Square POS, while remaining flexible enough to support the advanced promotion engine that makes Wearly unique.