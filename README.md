# 📦 Parcel Box International Couriers — Enterprise SaaS Platform v2.0

> A complete **production-ready courier management system** built with **Spring Boot 3.3 + Java 21 + React 19 + TypeScript + MySQL**.  
> Includes multi-module enterprise features, Redis caching, RabbitMQ messaging, MinIO storage, Prometheus/Grafana monitoring, and full CI/CD.

---

## 🏗 Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     Parcel Box v2.0                             │
├──────────────┬──────────────────────┬───────────────────────────┤
│  Frontend    │    Backend           │    Infrastructure          │
│  React 19    │    Spring Boot 3.3   │    MySQL 8                 │
│  TypeScript  │    Java 21           │    Redis 7                 │
│  Tailwind    │    Spring Security   │    RabbitMQ 3.12           │
│  React Query │    JPA / Flyway      │    MinIO (S3)              │
│  Recharts    │    MapStruct         │    Prometheus + Grafana    │
│              │    OpenAPI 3         │    Docker Compose          │
└──────────────┴──────────────────────┴───────────────────────────┘
```

---

## 🚀 Features

### Module 1 — Shipment Management
- Multi-package shipments with volumetric weight calculation
- Customs declaration, HS codes, declared value
- Insurance, shipping labels, QR codes, barcodes (ZXing)
- Commercial invoice & manifest generation (iText PDF)
- Real-time status tracking (10 statuses)

### Module 2 — Pickup Management
- Slot booking with time-slot selection
- Driver assignment and route tracking
- Pickup rescheduling & cancellation with reason
- Today's pickups dashboard view

### Module 3 — Advanced Pricing Engine
- Zone-based pricing (Zone A–E per continent)
- Weight slabs with per-kg pricing
- Fuel surcharge, GST (18%), remote area surcharge
- Insurance calculation (2% of declared value)
- Coupon/promo system (flat + percentage discounts)
- Volumetric weight (L×W×H÷5000)

### Module 4 — Payments
- Razorpay & Stripe gateway integration stubs
- UPI, Cash, Bank Transfer, Invoice support
- Refund management (full and partial)
- Payment history with status tracking

### Module 5 — Enterprise Admin Dashboard
- Revenue & shipment analytics with charts (Recharts)
- Monthly trends, status distribution pie chart
- Downloadable Excel reports (Apache POI)
- Courier partner performance tracking

### Module 6 — Courier Partner Integration
- Framework for DHL, FedEx, UPS, Aramex, Blue Dart, DTDC, India Post
- Per-partner API key/secret configuration
- Tracking sync, label generation, cancellation stubs
- Resilience4j circuit breaker & retry

### Module 7 — Notification Service
- Email via Spring Mail + Thymeleaf templates
- SMS/WhatsApp stubs (Twilio-ready)
- Async delivery via RabbitMQ queues
- Delivery logs with status tracking (SENT/FAILED/BOUNCED)
- In-app notifications with read/unread state

### Module 8 — Website CMS
- Editable static pages (Privacy, T&C, Careers, Franchise)
- Hero banners with CTA management
- Blog posts with SEO metadata
- Redis-cached public endpoints

### Module 9 — Employee & Operations
- Employee management by department
- Driver management with status tracking
- Branch/office management (HQ + sub-branches)
- Attendance tracking
- Task management with priority & due dates

### Module 10 — Infrastructure
- **Redis** — caching (countries, pricing, settings, dashboard)
- **RabbitMQ** — async notifications, tracking sync
- **MinIO/S3** — label & document storage
- **Prometheus + Grafana** — metrics & dashboards
- **Spring Boot Actuator** — `/health`, `/metrics`, `/prometheus`
- **JaCoCo** — code coverage reports
- **GitHub Actions** — CI/CD (build → test → Docker → deploy)
- **Docker Compose** — full stack with profiles

---

## 📁 Project Structure

```
parcelbox-system/
├── backend/                          # Spring Boot API
│   ├── src/main/java/com/parcelbox/backend/
│   │   ├── config/         # RedisConfig, RabbitMQConfig, SecurityConfig, OpenApiConfig
│   │   ├── controller/     # 9 controllers (Admin, Auth, CMS, Notification, Payment, Pickup, ...)
│   │   ├── dto/            # Request/Response DTOs
│   │   ├── entity/         # 30+ JPA entities
│   │   ├── repository/     # 25+ Spring Data repositories
│   │   ├── service/        # 14 business services
│   │   ├── security/       # JWT filter, utils, UserDetails
│   │   └── exception/      # Global exception handler
│   ├── src/main/resources/
│   │   ├── application.yml
│   │   └── db/migration/   # V1, V2, V3 Flyway migrations
│   └── src/test/           # Unit tests (PricingService, PaymentService)
├── frontend/                         # React 19 SPA
│   ├── src/
│   │   ├── pages/
│   │   │   ├── admin/      # Dashboard, Shipments, Pickups, Payments, Coupons,
│   │   │   │               # Reports, CMS, Notifications, Employees, Couriers
│   │   │   ├── customer/   # Dashboard, Shipments, Pickups, Payments, Notifications
│   │   │   └── public/     # Home, About, Track, Pricing, Contact
│   │   ├── layouts/        # AdminLayout (grouped nav), CustomerLayout, PublicLayout
│   │   ├── services/       # api.ts (all endpoints), apiClient.ts
│   │   ├── types/          # index.ts (complete TypeScript types)
│   │   └── contexts/       # AuthContext with JWT
├── monitoring/
│   ├── prometheus/prometheus.yml
│   └── grafana/provisioning/datasources/
├── .github/workflows/ci-cd.yml       # GitHub Actions pipeline
└── docker-compose.yml                # Full stack
```

---

## ⚡ Quick Start

### Prerequisites
- Java 21, Maven 3.9+
- Node.js 20+, npm
- Docker & Docker Compose (optional)
- MySQL 8 (or use Docker)

### Option A — Docker Compose (Recommended)

```bash
# Start full stack (MySQL + Redis + RabbitMQ + MinIO + App)
docker compose up -d

# With monitoring (Prometheus + Grafana)
docker compose --profile monitoring up -d

# With phpMyAdmin
docker compose --profile tools up -d
```

| Service     | URL                           | Credentials           |
|-------------|-------------------------------|-----------------------|
| Frontend    | http://localhost               | —                     |
| Backend API | http://localhost:8080/api      | —                     |
| Swagger UI  | http://localhost:8080/api/swagger-ui.html | — |
| RabbitMQ    | http://localhost:15672         | guest / guest         |
| MinIO       | http://localhost:9001          | minioadmin / minioadmin123 |
| Prometheus  | http://localhost:9090          | —                     |
| Grafana     | http://localhost:3001          | admin / parcelbox_grafana |
| phpMyAdmin  | http://localhost:8082          | root / parcelbox_root |

### Option B — Local Development

```bash
# 1. Start MySQL (or use Docker)
docker compose up mysql -d

# 2. Backend
cd backend
mvn spring-boot:run

# 3. Frontend
cd frontend
npm install
npm run dev
```

---

## 🔐 Default Credentials

| Role    | Email                          | Password      |
|---------|-------------------------------|---------------|
| Admin   | admin@parcelbox.com           | Admin@123     |
| Manager | manager@parcelbox.com         | Manager@123   |
| Customer | Register via /register       | Self-set      |

---

## 🌐 API Endpoints (Highlights)

| Method | Path | Description |
|--------|------|-------------|
| POST   | `/api/auth/login` | Login |
| POST   | `/api/auth/register` | Register customer |
| POST   | `/api/public/quote` | Get shipping quote |
| GET    | `/api/tracking/{number}` | Track shipment |
| GET    | `/api/admin/dashboard` | Admin stats |
| GET    | `/api/admin/reports/analytics` | Analytics summary |
| GET    | `/api/admin/reports/shipments/excel` | Download Excel |
| PUT    | `/api/pickups/{id}/confirm` | Confirm pickup |
| PUT    | `/api/pickups/{id}/assign-driver` | Assign driver |
| POST   | `/api/payments/cash` | Record cash payment |
| POST   | `/api/payments/{id}/refund` | Refund payment |
| GET    | `/api/public/cms/pages` | CMS pages |
| GET    | `/api/public/cms/banners` | Hero banners |

Full API docs: http://localhost:8080/api/swagger-ui.html

---

## 🧪 Tests

```bash
cd backend
mvn test                    # Run all tests
mvn verify                  # Tests + JaCoCo coverage
# Report: target/site/jacoco/index.html
```

---

## 🔧 Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DB_URL` | `jdbc:mysql://localhost:3306/parcelbox_db` | MySQL URL |
| `REDIS_HOST` | `localhost` | Redis host |
| `RABBITMQ_HOST` | `localhost` | RabbitMQ host |
| `JWT_SECRET` | (dev default) | JWT signing secret |
| `MAIL_PASSWORD` | — | Gmail app password |
| `RAZORPAY_KEY_ID` | — | Razorpay Key ID |
| `STRIPE_SECRET_KEY` | — | Stripe Secret Key |
| `S3_ACCESS_KEY` | `minioadmin` | MinIO/S3 access key |
| `STORAGE_PROVIDER` | `local` | `local` \| `s3` \| `minio` |

---

## 📊 Monitoring

Prometheus scrapes `/api/actuator/prometheus` every 15s.  
Grafana is pre-configured with Prometheus as datasource.  
Import dashboard ID **12900** (Spring Boot Micrometer) into Grafana for out-of-box metrics.

---

## 🏢 Company Information

**Parcel Box International Couriers**  
9-11-677, 11th Lane Extension, Syamalanagar, Guntur – 522006  
📞 9640314444 / 9640316666 | 📧 parcelboxcourier@gmail.com

---

*Built with ❤️ for Parcel Box International Couriers — v2.0.0*
