# 🌍 Rehberio: Interactive Tour Booking & Guide Finder Platform

Rehberio is a modern, full-stack marketplace platform designed as a clone of popular tour discovery applications like *GetYourGuide*. It connects local tour guides and booking companies with travelers seeking tailored travel experiences and guided tours.

This repository is structured as a monorepo containing both the .NET-based Clean Architecture backend and the React-based frontend.

---

## 🛠️ Tech Stack & Architecture

### Backend
- **Framework:** .NET 10.0 / ASP.NET Core Web API
- **Architecture:** Clean Architecture (Onion Pattern) with strict separation of concerns (API, Application, Domain, Infrastructure).
- **Design Patterns:** CQRS (Command Query Responsibility Segregation) implemented via **MediatR**.
- **ORM & Database:** Entity Framework Core with **PostgreSQL**.
- **Security & Identity:** JWT Authentication & Role-based Authorization (Customer, TourGuide, TourCompany).
- **Validation:** FluentValidation for request model validation.
- **AWS Integration:** AWS S3 for secure, pre-signed URL image uploads; AWS SES for transactional mail delivery.
- **Real-Time Features:** **SignalR** for real-time notifications and server-sent updates.
- **Features:** Global Exception Handling middleware, AutoMapper, Soft-Delete, Swagger OpenAPI specs.

### Frontend
- **Framework:** React 18 with **TypeScript**
- **Build Tool:** Vite
- **UI Framework:** Mantine UI (fully customized light/dark theme compatibility)
- **State Management:** React Context API (AuthContext, FavoritesContext, ThemeContext)
- **Routing:** React Router v7
- **API Client:** Axios (featuring a global response interceptor for automatic expired token detection and logouts)
- **Localization:** i18next supporting complete multi-language toggles (TR/EN).

---

## 📁 Repository Structure

```
rehberino-mono/
├── backend/                  # .NET Web API Core Application
│   ├── Rehberio.API/         # Presentation Layer (Controllers, Middlewares, Program.cs)
│   ├── Rehberio.Application/ # Application Core (CQRS Handlers, DTOs, Repository Interfaces)
│   ├── Rehberio.Domain/      # Domain Layer (Entities, Enums, Value Objects)
│   └── Rehberio.Infrastructure/ # Data Access, DB Context, AWS & SMS Integrations
├── frontend/                 # React Single Page Application (SPA)
│   ├── src/                  # Components, Hooks, Context Providers, Screens
│   ├── public/               # Static assets
│   ├── index.html
│   └── package.json
└── README.md                 # Main Documentation
```

---

## 🚀 Getting Started & Local Installation

### Prerequisites
- [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0)
- [Node.js](https://nodejs.org/) (v18+)
- [PostgreSQL](https://www.postgresql.org/) (or an active Docker container running Postgres)

---

### 1. Setting Up the Backend

1. **Navigate to the Backend Directory:**
   ```bash
   cd backend
   ```

2. **Configure App Settings:**
   Open [backend/Rehberio.API/appsettings.json](backend/Rehberio.API/appsettings.json) and configure your database connection string and secret keys:
   ```json
   {
     "ConnectionStrings": {
       "DefaultConnection": "Host=localhost;Database=rehberiodb;Username=postgres;Password=yourpassword"
     },
     "JwtSettings": {
       "SecretKey": "YOUR_SUPER_SECRET_JWT_KEY_AT_LEAST_32_CHARS"
     },
     "AWS": {
       "AccessKey": "YOUR_AWS_ACCESS_KEY",
       "SecretKey": "YOUR_AWS_SECRET_KEY",
       "BucketName": "your-s3-bucket-name",
       "Region": "eu-north-1"
     }
   }
   ```

3. **Apply Database Migrations & Startup:**
   The backend automatically applies EF database migrations on startup. Ensure your PostgreSQL server is active, and launch the project:
   ```bash
   dotnet run --project Rehberio.API
   ```
   The backend API will start running and automatically create the database schema. You can access the Interactive Swagger documentation at: `http://localhost:5000/swagger`.

---

### 2. Setting Up the Frontend

1. **Navigate to the Frontend Directory:**
   ```bash
   cd frontend
   ```

2. **Install Dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Create a `.env` file in the root of the frontend folder:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

4. **Run in Development Mode:**
   ```bash
   npm run dev
   ```
   Open your browser and navigate to `http://localhost:5173`.

---

### 3. Seeding Mock Data (Highly Recommended)

When you first launch the project, the database will be empty. To seed the database with mock tours, reviews, guides, and users to instantly preview and test the platform:

1. Launch both the backend API and frontend client.
2. Go to the backend Swagger documentation at `http://localhost:5000/swagger`.
3. Locate the **`Seed`** controller section.
4. Execute the `POST /api/Seed/reset-and-seed-all` endpoint.
5. This drops any old schema, recreates the tables, and seeds the database with:
   - Languages (English, Turkish, German)
   - 5 Tour Organizers (Guides and Companies)
   - 10 Customers
   - 10 Active Tours populated with high-quality stock image URLs
   - Mock bookings and reviews.
6. **Default Login Credentials:** All seeded users are configured with the password **`Sifre.123!`**. You can inspect the seeded accounts using Swagger or directly via your PostgreSQL client.

---

## 🌟 Key Features Walkthrough

- **Custom Recommendation System:** Home page utilizes custom category queries and rating metrics to dynamically surface recommended and trending local tours.
- **Wishlist & Favorites Management:** Fully state-synchronized favorites drawer with responsive styling compatible across light and dark theme configurations.
- **Completed Tour Reviews & Ratings:** Customers who have completed confirmed bookings can easily add 1-to-5 star ratings and reviews through an interactive modal. Tour detail pages display these dynamically, detailing average score aggregates.
- **In-App Live Notification Center:** Real-time push logic linked directly to backend status updates. A navigation header badge actively updates to show unread notification counts, fetching detailed items based on auth role permissions.
