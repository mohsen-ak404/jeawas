# Jeawas Perfume Storefront (عطر جیواز)

A high-fidelity, responsive, right-to-left (RTL) e-commerce storefront UI for **Jeawas Perfume**, engineered directly from a Figma design system using semantic HTML5, modern CSS3, and vanilla JavaScript.

---
## Live Demo

**[View Live Storefront Demo](https://mohsen-ak404.github.io/jeawas/)**
## Overview

**Jeawas** is a modern Persian perfume and fragrance e-commerce web interface designed with a strong focus on visual precision, clean component hierarchy, and zero external framework overhead. The storefront delivers a unified multi-page shopping experience—from product discovery and filtering to detailed product inspection, editorial blog content, and shared cart management.

---

## Key Features

- **Native RTL & Persian Typography:** Built ground-up with `dir="rtl"` and `lang="fa"`, utilizing the **Vazirmatn** typeface with calibrated weights, line heights, and spacing for Persian UI readability.
- **Pixel-Aligned Landing Experience:** Replicates the Figma desktop and mobile landing frames with custom offer banners, discount badges, category carousels, brand highlights, and trust indicators.
- **Zero-Dependency Front-End Stack:** Pure HTML5, CSS3 (CSS Custom Properties, Flexbox, CSS Grid), and modular ES6+ JavaScript—ensuring fast load times and straightforward maintainability.
- **Unified Cross-Page Navigation:** Consistent header, search/navigation links, mobile menu controls, and footer structure shared across all storefront pages.
- **Client-Side State Persistence:** Shared shopping cart, product selection states, and interactive UI controls powered by `localStorage` and vanilla DOM manipulation.

---

## Pages & Architecture

The storefront consists of 10 interconnected HTML pages sharing a centralized stylesheet (`style.css`) and behavior script (`script.js`):

| File | Page Name | Description |
| :--- | :--- | :--- |
| `index.html` | **Landing Page** | Primary homepage featuring the hero showcase, promotional offers, featured product carousels, discount/status badges, blog previews, and trust benefits. |
| `plp.html` | **Product Listing Page (PLP)** | Catalog view with breadcrumbs, sorting controls, product grid cards, and filtering options (brand, price, scent profile, volume, availability). |
| `pdp.html` | **Product Detail Page (PDP)** | Dedicated product view including image gallery, volume/scent selectors, pricing/discount badges, technical fragrance notes, and related items. |
| `blog.html` & `article.html` | **Blog & Editorial** | Fragrance guides, perfume reviews, and single article view featuring original cover artwork. |
| `about.html` | **About Us** | Brand story, authenticity guarantees, and visual showcase of Jeawas Perfume. |
| `contact.html` | **Contact Us** | Customer support channels, store contact details, and inquiry form layout. |
| `cart.html`, `checkout.html` & `profile.html` | **Cart, Checkout & Account** | Shared shopping cart, checkout flow, order summary, and user profile views. |

---

## Design System & Responsiveness

- **CSS Architecture (`style.css`):**
  - Centralized `:root` design tokens for brand colors, surface backgrounds, borders, shadows, border-radii, and spacing scales.
  - Component-driven class naming for cards, badges, buttons, sliders, and layout shells.
- **Verified Breakpoints:**
  - **Desktop:** `1512px` wide container grid matching the primary Figma desktop artboards.
  - **Mobile:** `393px` and `320px` viewports with adaptive grids, stacked navigation, and touch-friendly controls.
- **Asset Management (`assets/`):**
  - Optimized product photography, editorial banners, brand logos, and crisp SVG icons with zero broken asset paths.

---

## Interactive Storefront Logic (`script.js`)

- **Shared Shopping Cart:** Add-to-cart actions across the landing page, PLP, and PDP synchronize with a single persistent cart state and dynamically update header cart counters.
- **Catalog Filtering & Sorting:** Interactive UI controls on the listing page for filtering products and toggling filter states.
- **Product Variant & Gallery Controls:** Interactive selection of fragrance volumes/options and product view states on the detail page.
- **Responsive UI Toggles:** Mobile navigation drawer, accordions, and carousel navigation controls.

---

## Project Structure

```text
Jeawas/
├── index.html          # Main Landing Page (Complete)
├── plp.html            # Product Listing Page & Filters
├── pdp.html            # Product Detail Page
├── blog.html           # Blog & Articles Listing
├── article.html        # Single Article Page
├── about.html          # About Us Page
├── contact.html        # Contact Us Page
├── cart.html           # Shopping Cart Page
├── checkout.html       # Checkout Page
├── profile.html        # User Profile Page
├── style.css           # Global CSS variables, component styles & media queries
├── script.js           # Shared cart state, filters & interactive UI behavior
├── assets/             # Product photos, article artwork & SVG icons
└── README.md           # Project documentation
