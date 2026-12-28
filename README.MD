# GADGETORY

GADGETORY is a digital electronics catalog built with React 18, Vite, and React Router DOM. It fetches live product data from the DummyJSON API and lets visitors browse devices across four categories, inspect product details, manage a persistent shopping cart, and generate pre-filled WhatsApp order messages.

> **Status note:** The WhatsApp destination number (`6281234567890` in `src/utils/constants.js`) is currently a placeholder. Replace it with an active store number before accepting real customer orders.

## Live Demo

- **GitHub Pages:** https://aryanreynara224-cyber.github.io/Gadgetory/
- **Vercel:** https://gadgetory-snowy.vercel.app/

## Features

- **Product Catalog:** Displays electronics data fetched dynamically from the DummyJSON API with deduplication by product ID.
- **Hero Showcase:** Interactive layered product carousel with pointer drag, touch swipe, arrow buttons, indicator ticks, keyboard navigation (`ArrowLeft` / `ArrowRight`), and quick access to product details and Add to Cart.
- **Category Showcase:** Four editorial category sections on the homepage showing up to four real product previews per category with direct links to pre-filtered catalog views.
- **Search, Filter & Sorting:** Case-insensitive search across product name, brand, and category; URL-synced category filtering (`?category=`); sorting by default order, lowest price, highest price, highest rating, and stock availability; plus a one-click reset.
- **Product Detail Page:** Multi-image gallery, specifications from API data, rating display when available, stock status, Add to Cart, WhatsApp ordering, and related products from the same category.
- **Shopping Cart with CRUD:** React Context cart supporting Add to Cart, increase/decrease quantity within stock limits, single-item removal with inline confirmation, and Clear Cart with confirmation dialog (`Escape` supported).
- **Persistent Cart (`localStorage`):** Saves and validates cart data under the `gadgetory_cart` key using lazy restoration, schema validation, ID deduplication, and safe fallbacks when storage is unavailable or corrupted.
- **Cross-Tab Cart Synchronization:** Listens to the browser `storage` event so changes in one tab reflect in other same-origin tabs without write-back loops. Invalid payloads from other tabs are ignored without overwriting valid state.
- **Strict Stock & Price Validation:** Shared validation helpers classify stock as `in_stock` (positive integer), `out_of_stock` (`0`), or `invalid` (negative, `null`, `undefined`, string, decimal, `NaN`, `Infinity`). Prices must be finite non-negative numbers.
- **USD to IDR Currency Conversion:** Stores original USD prices from the API and formats displayed amounts in Indonesian Rupiah using a fixed rate of **Rp18.300/USD** (`formatRupiah`) to prevent double conversion.
- **WhatsApp Ordering:** Builds encoded `wa.me` order messages containing product details, IDR price, and a deployment-safe detail link (currently using a placeholder number). Orders are blocked for out-of-stock, invalid-stock, or invalid-product entries.
- **SafeImage & Fallback Handling:** Sequential image loading fallback from optional local assets (`public/images/products/`) to API thumbnails to a local SVG placeholder (`./images/products/placeholder.svg`).
- **UI States & Resilience:** Loading skeletons, error states with retry, empty states, and **partial API failure** handling via `Promise.allSettled` so healthy categories remain visible if another category request fails.
- **Responsive & Accessible:** Mobile-first layout covering `390px`, `768px`, `1024px`, and `1440px`, minimum `44x44px` touch targets, WCAG AA text contrast, visible `:focus-visible` indicators, semantic HTML landmarks, and `prefers-reduced-motion` support.

## Product Categories

- Smartphones
- Laptops
- Tablets
- Mobile Accessories

## Technologies

- **HTML5 & CSS3** (custom properties in `tokens.css`, scoped page/component stylesheets, container and media queries)
- **JavaScript (ES Modules)**
- **React 18** (`react`, `react-dom`)
- **Vite 6** (`@vitejs/plugin-react`)
- **React Router DOM 7** (`HashRouter`)
- **React Context API** (`ProductContext`, `CartContext`)
- **DummyJSON API**
- **Browser `localStorage` & `storage` event**
- **Google Fonts** (`Plus Jakarta Sans` and `Inter`)

## API Sources

Product data is loaded in parallel from DummyJSON:

- [Smartphones](https://dummyjson.com/products/category/smartphones)
- [Laptops](https://dummyjson.com/products/category/laptops)
- [Tablets](https://dummyjson.com/products/category/tablets)
- [Mobile Accessories](https://dummyjson.com/products/category/mobile-accessories)

## Business Logic

- **Currency:** Original USD prices are preserved in state and `localStorage`. All displayed prices and subtotals are formatted with `Intl.NumberFormat("id-ID")` using the fixed rate `USD_TO_IDR = 18300`. Invalid prices display `"Harga tidak tersedia"` rather than `NaN`, `Infinity`, or negative values.
- **Stock Rules:**
  - Products with `stock === 0` remain visible in the catalog with the **"Stok Habis"** label.
  - Out-of-stock and invalid-stock products cannot be added to the cart or ordered via WhatsApp.
  - Cart quantities are integer values between `1` and the product's available stock.
  - If a cart item's stock later becomes `0`, invalid, or unverified, it stays visible so the user can remove it, but it is excluded from `totalItems` and `subtotalUSD` (`Subtotal tersedia`).
- **Cart Storage:** Only whitelisted product fields and original USD prices are serialized under `gadgetory_cart`. Cross-tab synchronization uses last-write-wins semantics inherent to `localStorage`.
- **WhatsApp Placeholder:** `WHATSAPP_NUMBER` is currently set to `6281234567890` for demonstration purposes. Do not treat the app as ready for live order intake until replaced with a verified store number.

## Project Structure

```text
gadgetory/
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── DESIGN.md
├── README.MD
├── public/
│   └── images/
│       └── products/
│           ├── catalog/
│           ├── featured/
│           └── placeholder.svg
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   ├── components/
│   │   ├── CategoryShowcase.jsx
│   │   ├── Footer.jsx
│   │   ├── HeroSection.jsx
│   │   ├── Navbar.jsx
│   │   ├── ProductCard.jsx
│   │   ├── ProductCatalog.jsx
│   │   ├── SafeImage.jsx
│   │   └── SearchFilter.jsx
│   ├── context/
│   │   ├── CartContext.jsx
│   │   └── ProductContext.jsx
│   ├── hooks/
│   │   └── useAddToCartFeedback.js
│   ├── pages/
│   │   ├── CatalogPage.jsx
│   │   ├── HomePage.jsx
│   │   ├── ProductDetailPage.jsx
│   │   └── ShoppingCartPage.jsx
│   ├── services/
│   │   └── productApi.js
│   ├── styles/
│   │   ├── cart.css
│   │   ├── catalog.css
│   │   ├── category-showcase.css
│   │   ├── global.css
│   │   ├── hero-showcase.css
│   │   ├── product-detail.css
│   │   └── tokens.css
│   └── utils/
│       ├── cartStorage.js
│       ├── catalogFilters.js
│       ├── constants.js
│       ├── currency.js
│       ├── imageMapper.js
│       └── whatsapp.js
└── docs/
    ├── analisis-api.md
    ├── desain-ui-ux.md
    ├── rencana-katalog.md
    └── legacy/
        ├── index-v1.html
        ├── katalog-v1.html
        ├── package-v1.json
        └── package-lock-v1.json
```

## Installation & How to Run

1. Clone the repository:

   ```bash
   git clone https://github.com/aryanreynara224-cyber/Gadgetory.git
   ```

2. Navigate to the project folder:

   ```bash
   cd gadgetory
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

An active internet connection is required to load Google Fonts and fetch product data from DummyJSON.

## Production Build

Build the application for production:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Deployment Information

- Vite is configured with `base: "./"` in `vite.config.js` and uses `HashRouter`, ensuring relative asset paths and client-side routes work on both subpath deployments (GitHub Pages) and root-domain deployments (Vercel).
- Output directory: `dist/` (ignored from Git via `.gitignore`).
- Before publishing for live store use, replace the placeholder `WHATSAPP_NUMBER` in `src/utils/constants.js` and complete manual browser verification across `390px`, `768px`, `1024px`, and `1440px` viewports.

## Developer

Developed as a frontend web development portfolio project demonstrating React architecture, API resilience, client-side state persistence, responsive editorial UI, and accessibility practices.
