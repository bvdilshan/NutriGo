# Stayhe Healthy Food Ordering Backend API

A RESTful backend for **Stayhe**, built with **Spring Boot 4.1**, **Java 21**, **MySQL 8 (Spring Data JPA + Flyway)**, **AWS S3**, and **stateless JWT security** following clean layered architecture.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Spring Boot 4.1 (`spring-boot-starter-webmvc`, `spring-boot-starter-actuator`) |
| Language | Java 21 |
| Database | MySQL 8 (`spring-boot-starter-data-jpa`, `mysql-connector-j`) |
| Migrations | Flyway (`spring-boot-starter-flyway`, `flyway-mysql`) |
| Media Storage | AWS S3 SDK v2 (`S3StorageServiceImpl`, MinIO/LocalStack compatible) |
| Security | Spring Security + Stateless JWT (JJWT 0.11.5) |
| Validation | Jakarta Bean Validation (`jakarta.validation`) |
| Build Tool | Maven (`./mvnw` / `.\mvnw.cmd`) |

## Package Structure

```text
src/main/java/com/stayhe/api/
├── StayheApplication.java
├── config/          # AppProperties, S3Config, SecurityConfig (CORS + RBAC), AdminSeeder
├── security/        # JwtService, JwtAuthenticationFilter, UserPrincipal, 401/403 handlers
├── controller/      # Public, customer, and /api/admin/** REST controllers
├── service/         # Business & StorageService interfaces
├── service/impl/    # Service implementations (including S3StorageServiceImpl & JPA @Transactional services)
├── repository/      # Spring Data JPA repositories + JPA Criteria ProductRepositoryImpl
├── model/           # JPA @Entity & @Embeddable models + domain enums
├── dto/             # Validated request/response Java records
├── mapper/          # Entity <-> DTO mappers
└── exception/       # Domain exceptions & @RestControllerAdvice GlobalExceptionHandler
```

## Configuration & Environment Variables

Configuration lives in `src/main/resources/application.yml` with environment variable overrides:

| Variable | Description | Default |
|---|---|---|
| `SPRING_DATASOURCE_URL` | MySQL JDBC URL | `jdbc:mysql://localhost:3306/stayhe?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true` |
| `SPRING_DATASOURCE_USERNAME` | MySQL username | `root` |
| `SPRING_DATASOURCE_PASSWORD` | MySQL password | — |
| `JPA_DDL_AUTO` | Hibernate schema validation/DDL mode | `validate` |
| `FLYWAY_ENABLED` | Enable Flyway SQL migrations | `true` |
| `AWS_S3_BUCKET` | Target S3 / MinIO bucket name | — |
| `AWS_REGION` | AWS region | `us-east-1` |
| `AWS_S3_PUBLIC_BASE_URL` | CloudFront or public bucket base URL | Standard S3 URL if unset |
| `AWS_S3_ENDPOINT` | Optional S3-compatible endpoint (MinIO / LocalStack) | — |
| `AWS_S3_PATH_STYLE_ACCESS` | Enable path-style URLs for MinIO/LocalStack | `false` |
| `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` | Optional static credentials (uses IAM role chain when omitted) | — |
| `JWT_SECRET` | Base64 or raw secret (>= 256 bits) for HS256 JWT signing | Ephemeral key if unset |
| `JWT_EXPIRATION_MS` | JWT lifetime in milliseconds | `86400000` (24h) |
| `CORS_ALLOWED_ORIGINS` | Comma-separated allowed CORS origins | `http://localhost:5173,http://localhost:3000` |
| `ADMIN_SEED_ENABLED` | Enable initial admin user seeding on startup | `false` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Seeded admin credentials (required if seeding enabled) | — |

## Relational Schema (Flyway)

Flyway migration [V1__init_schema.sql](src/main/resources/db/migration/V1__init_schema.sql) provisions normalized MySQL tables:
- `users`, `user_addresses` (`BILLING` / `SHIPPING`), `user_wishlist`
- `categories`
- `products`, `product_tags`, `product_images`, `product_additional_info`
- `orders`, `order_items`
- `blog_posts`, `blog_post_tags`
- `reviews`

## S3 Media Prefixes & Endpoints

Uploaded images (`JPEG`, `PNG`, `WEBP`, `GIF`) are stored in S3 under organized prefixes (`avatars/`, `categories/`, `products/`, `uploads/`) and return their public S3 or CloudFront URL:
- `POST /api/users/me/avatar` → `avatars/<uuid>.<ext>`
- `POST /api/admin/categories/{id}/image` → `categories/<uuid>.<ext>`
- `POST /api/admin/products` / `POST /api/admin/products/{id}/images` → `products/<uuid>.<ext>`
- `POST /api/admin/images` (`prefix` param defaults to `uploads`) → `uploads/<uuid>.<ext>`
- `DELETE /api/admin/images/{*key}` or `DELETE /api/admin/images?target=<url-or-key>` → deletes object from S3

## Health Check

- `GET /actuator/health` — Publicly accessible for AWS ALB / ECS health checks.

## Running Locally & With Docker

### Maven Tests
```powershell
cd backend
.\mvnw.cmd test
```

### Docker Compose (App + MySQL 8 + MinIO)
```powershell
cd backend
docker compose up --build
```
