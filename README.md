# ATUZA — Online Clothing Store

<p align="center">
  <strong>Everyday Style. Effortless Elegance.</strong>
</p>

ATUZA is a full-stack e-commerce web application designed to provide a modern and convenient online clothing shopping experience. It features a customer-facing storefront and an administrative dashboard for managing products, categories, inventory, customers, and orders.

## Project Overview

ATUZA aims to simplify online clothing shopping through a clean storefront, product discovery, customer accounts, wishlist management, shopping cart, and checkout functionality.

The administrative dashboard provides tools to manage the store's catalogue, product variants, inventory, and customer orders.

## Key Features

### Customer Storefront
- Browse products and clothing categories.
- View detailed product information.
- Search and sort products.
- Explore products by category.
- Select available sizes and colours.
- Add products to the shopping cart.
- Add and remove wishlist items.
- Customer registration and login.
- Secure, authenticated checkout.
- Cash on Delivery (COD).
- View personal order history.
- Receive order confirmation and order numbers.

### Admin Dashboard
- Admin authentication and protected routes.
- Create, update, and delete products.
- Create and manage product categories.
- Manage product variants by size and colour.
- Add and update variant stock quantities.
- Monitor total available inventory.
- View registered customers.
- View customer orders.
- Update order statuses.

### Inventory Management
- Multiple variants for each product.
- Individual stock quantities for each size and colour combination.
- Automatic total stock calculation.
- Stock reduction after successful order placement.
- Inventory information available to the storefront.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React |
| Programming Language | JavaScript |
| Styling | CSS |
| Routing | React Router |
| Backend | Node.js |
| API Framework | Express.js |
| Database | PostgreSQL (Neon) |
| ORM | Prisma |
| Authentication | JSON Web Tokens (JWT) |
| Password Hashing | bcrypt |
| API Testing | Thunder Client / Postman |

## Project Structure

```text
ATUZA/
│
├── threadline-frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       └── storefront/
│           ├── components/
│           ├── pages/
│           └── styles/
│
├── threadline-backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── prisma/
│   ├── routes/
│   ├── scripts/
│   ├── src/
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

## Database

ATUZA uses PostgreSQL with Prisma ORM.

The database includes models for:

- User
- Product
- Category
- ProductVariant
- Address
- Cart
- CartItem
- Wishlist
- WishlistItem
- Order
- OrderItem
- OrderCounter

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git
- A PostgreSQL database or Neon account

### 1. Clone the Repository

```bash
git clone https://github.com/UmamahAbid15/ATUZA.git
cd ATUZA
```

### 2. Configure the Backend

```bash
cd threadline-backend
npm install
```

Create a `.env` file using `.env.example` as your template.

Add your own database connection string, JWT secret, and other required environment variables.

**Never share your actual `.env` file or database credentials.**

### 3. Configure Prisma

Generate the Prisma client and synchronize your database:

```bash
npx prisma generate
npx prisma db push
```

### 4. Start the Backend

```bash
npm run dev
```

The backend API runs at:

`http://localhost:5000`

### 5. Configure the Frontend

Open a second terminal:

```bash
cd threadline-frontend
npm install
npm run dev
```

The frontend development server runs at:

`http://localhost:5173`

## Security

- JWT-based authentication.
- Password hashing with bcrypt.
- Protected administrative routes.
- Role-based authorization.
- Environment variables for sensitive configuration.
- Separate customer and admin authentication flows.

## Future Enhancements

- Online payment gateway integration.
- Product image upload functionality.
- Customer reviews and ratings.
- Advanced filtering and recommendations.
- Enhanced order tracking.
- Further UI and mobile responsiveness improvements.

## Project Information

**Project:** ATUZA — Online Clothing Store  
**Project Type:** Full-Stack E-Commerce Web Application  
**Frontend:** React  
**Backend:** Node.js and Express.js  
**Database:** PostgreSQL with Prisma ORM

---

<p align="center">
  <strong>ATUZA</strong><br/>
  Everyday Style. Effortless Elegance.
</p>