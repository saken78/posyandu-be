# Posyandu API

![Posyandu logo](./assets/posyandu.png)

REST API for Posyandu (integrated community health post) data management: citizen registration and category-specific health screening with WHO-based anthropometric calculations.

[![NestJS](https://img.shields.io/badge/NestJS-12-e0234e?logo=nestjs&logoColor=white)](https://nestjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-7-2d3748?logo=prisma&logoColor=white)](https://www.prisma.io/)
[![MySQL](https://img.shields.io/badge/Database-MySQL%20%2F%20MariaDB-4479a1?logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Bun](https://img.shields.io/badge/Bun-package%20manager-000000?logo=bun&logoColor=white)](https://bun.sh/)
[![License: UNLICENSED](https://img.shields.io/badge/license-UNLICENSED-red)](#license)

> **Quick links:** [Architecture](#architecture) · [Data model](#data-model--lifecycle) · [API reference](#api-reference) · [Getting started](#getting-started) · [Module graph](./graph.svg)

---

## Table of Contents

- [Overview](#overview)
- [Main Features](#main-features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Data Model & Lifecycle](#data-model--lifecycle)
- [API Reference](#api-reference)
- [Authentication & Security](#authentication--security)
- [Environment Variables](#environment-variables)
- [Getting Started](#getting-started)
- [Scripts](#scripts)
- [Testing](#testing)
- [Background Jobs](#background-jobs)
- [Error Handling & Logging](#error-handling--logging)
- [Project Conventions](#project-conventions)
- [Deployment](#deployment)
- [Known Limitations & Roadmap](#known-limitations--roadmap)
- [Contributing](#contributing)
- [License](#license)
- [Author](#author)

---

## Overview

Posyandu API is a backend-only NestJS service for managing Posyandu residents (`warga`) and their health screening records. It provides:

- Account management for Posyandu staff.
- A single citizen registry keyed by NIK.
- Category-specific screening modules for toddlers, preschool children, adolescents, adults, elderly people, and pregnant women.
- Server-side anthropometric classification based on WHO growth references and MUAC cut-offs.

The repository is an active early-stage project (`version 0.0.1`, `private: true`). There is no frontend, payment, order, or inventory module in this codebase.

## Main Features

- **Authentication with JWT and signed cookies.** Access token (15 minutes) and refresh token (7 days) are stored in signed, HTTP-only cookies.
- **Refresh token rotation.** Login, token refresh, and name changes rotate the refresh token and replace the stored Argon2 hash.
- **Citizen registry.** Create, search, retrieve by NIK, and delete `warga` records.
- **Six screening modules.** `balita`, `prasekolah`, `remaja`, `dewasa`, `lansia`, and `ibuhamil`.
- **WHO-based calculations.**
  - BMI-for-age for preschool children (WHO 2006).
  - BMI-for-age for school-age children and adolescents (WHO 2007).
  - Fixed adult BMI cut-offs for adults and elderly people.
  - Head circumference-for-age (LIKA) for children.
  - MUAC (LILA) cut-offs for toddlers, pregnant women, adolescents, adults, and elderly people.
- **Request validation with Zod.** Schemas live beside each module in `*.model.ts`.
- **Pagination and filtering.** Screening lists support `page`, `take`, `q`, and `tipe` (where supported).
- **Winston logging.** Application and service logs are written to the console.
- **Strong TypeScript configuration.** Strict mode, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, and other safety checks are enabled.

## Tech Stack

| Layer                           | Technology                      | Version               | Purpose                                                                 |
| ------------------------------- | ------------------------------- | --------------------- | ----------------------------------------------------------------------- |
| Package manager / script runner | Bun                             | `bun.lock` present    | Install dependencies and run scripts (`bunx --bun` is used for Prisma). |
| Framework                       | NestJS                          | `^12.0.1` – `^12.5.0` | HTTP modules, controllers, guards, dependency injection.                |
| Language                        | TypeScript                      | `^6.0.2`              | ESM (`"type": "module"`) with `nodenext` module resolution.             |
| ORM                             | Prisma Client                   | `7`                   | Type-safe database access.                                              |
| Database driver                 | `@prisma/adapter-mariadb`       | `^7.10.1`             | MariaDB/MySQL adapter with a connection limit of 5.                     |
| Database                        | MySQL / MariaDB                 | Provider: `mysql`     | Stores users, citizens, and screening records.                          |
| Authentication                  | `@nestjs/jwt` + `cookie-parser` | `^12.0.5`, `^1.4.7`   | HS256 JWT signing and signed HTTP-only cookies.                         |
| Password hashing                | `argon2`                        | `^0.45.2`             | Argon2 hashing with `memoryCost: 65536`, `timeCost: 3`.                 |
| Validation                      | Zod                             | `^4.6.7`              | Request body/query validation through a custom pipe.                    |
| Logging                         | Winston + `nest-winston`        | `^3.19.0`, `^2.0.0`   | Console logging with labels and timestamps.                             |
| Configuration                   | `@nestjs/config` + `dotenv`     | `^12.1.1`, `^18.0.10` | Global environment configuration.                                       |
| Testing                         | Vitest                          | `^4.1.2`              | Unit tests for anthropometric calculators.                              |
| HTTP test client                | Supertest                       | `^7.0.0`              | E2E scaffold test (currently not aligned with the application routes).  |

## Architecture

### Module dependency graph

The repository includes a generated Graphviz dependency graph:

[![Posyandu module dependency graph](./graph.svg)](./graph.svg)

> The graph is generated from module imports and currently predates the `lansia` and `ibu_hamil` modules. The Mermaid diagrams below describe the current application structure.

### Request flow

```mermaid
flowchart LR
    Client["Client"] --> Parser["cookie-parser + CORS"]
    Parser --> Log["LogMiddleware (Winston)"]
    Log --> Guard{"CookiesChecker required?"}
    Guard -- "No" --> Pipe
    Guard -- "Yes / valid access cookie" --> Pipe["ZodValidationPipe"]
    Guard -- "Missing / invalid token" --> Error["Nest exception layer"]
    Pipe --> Controller["Controller"]
    Controller --> Service["Service"]
    Service --> Helpers["lib/imt + lib/ukur + lib/helper"]
    Service --> Prisma["Prisma Client + MariaDB adapter"]
    Prisma --> DB[("MySQL / MariaDB")]
    Service --> Response["jsonOk / jsonCreated / jsonList"]
    Response --> Client
    Service -- "HttpException / unexpected error" --> Error
```

### Application bootstrap

`src/main.ts` performs the following steps:

1. Creates the Nest application.
2. Replaces the default logger with the Winston Nest provider.
3. Sets the global route prefix to `/v1/api`.
4. Registers `cookie-parser` with the `SECRET` environment variable.
5. Enables CORS with `credentials: true` (no explicit origin allow-list).
6. Listens on `env.PORT`.

### Folder structure

```text
.
├── assets/
│   └── posyandu.png
├── prisma/
│   └── schema.prisma
├── src/
│   ├── auth/                 # register, login, account management
│   ├── balita/               # toddler screening
│   ├── common/               # auth guard, logging middleware, Winston config
│   ├── dewasa/               # adult screening
│   ├── ibu_hamil/            # pregnant-women screening
│   ├── lansia/               # elderly screening
│   ├── lib/                  # env, Prisma, response helpers, IMT/LIKA/LILA logic
│   ├── pra_sekolah/          # preschool screening
│   ├── remaja/               # adolescent screening
│   ├── token/                # refresh-token endpoint
│   ├── warga/                # citizen registry
│   ├── generated/            # generated Prisma Client (gitignored)
│   ├── app.module.ts
│   └── main.ts
├── test/
│   └── app.e2e-spec.ts
├── graph.svg
├── package.json
├── prisma7.config.ts
├── tsconfig.json
├── vitest.config.ts
└── vitest.config.e2e.ts
```

### Module responsibilities

| Layer          | Location                       | Responsibility                                                                                    |
| -------------- | ------------------------------ | ------------------------------------------------------------------------------------------------- |
| Controller     | `src/<module>/*.controller.ts` | Declares routes, applies guards and Zod pipes, and wraps results with response helpers.           |
| Service        | `src/<module>/*.service.ts`    | Contains business logic, database queries, validation of domain rules, and calculated fields.     |
| Model          | `src/<module>/*.model.ts`      | Exports Zod schemas, inferred request types, and response/row types. These are not Prisma models. |
| Prisma schema  | `prisma/schema.prisma`         | Defines tables, columns, indexes, enums, and relations.                                           |
| Shared library | `src/lib/`                     | Cross-cutting helpers for environment, Prisma, HTTP responses, pagination, IMT, LIKA, and LILA.   |
| Common         | `src/common/`                  | `CookiesChecker` authentication guard, `LogMiddleware`, and Winston configuration.                |

### Shared library (`src/lib/`)

| File            | Purpose                                                                                                         |
| --------------- | --------------------------------------------------------------------------------------------------------------- |
| `env.ts`        | Loads `.env`, validates required variables, and exports a typed `env` object.                                   |
| `secret.ts`     | Exports `SECRET` for JWT and signed-cookie operations.                                                          |
| `prisma.ts`     | Creates the singleton Prisma Client using the MariaDB adapter (`connectionLimit: 5`).                           |
| `response.ts`   | Defines `jsonOk`/`jsonOK`, `jsonCreated`, `jsonList`, and `jsonPaginated`. `jsonList` adds pagination metadata. |
| `pagination.ts` | Defines `parsePagination`, which clamps `page` and `take` (maximum 100).                                        |
| `helper.ts`     | Maps raw SQL/Prisma rows to API-shaped objects and normalizes dates/decimals.                                   |
| `imt.ts`        | Routes BMI calculation to the correct category implementation.                                                  |
| `imt/`          | WHO BMI-for-age LMS tables, adult cut-offs, and router tests.                                                   |
| `ukur.ts`       | Exports LIKA, LILA, and age-in-months calculators.                                                              |
| `ukur/`         | WHO head-circumference LMS data and MUAC classification rules.                                                  |

### Request pipeline notes

- The global prefix is `/v1/api`, so every route is served under that prefix.
- `LogMiddleware` is registered in `AppModule` for the `/api/*path` route pattern and logs the incoming request URL.
- `CookiesChecker` reads the signed `access_token` cookie, verifies it as an HS256 JWT, and assigns `{ id, username, fullname }` to `req.user`.
- Zod validation is applied per route with `@Body(new ZodValidationPipe(...))` or `@Query(new ZodValidationPipe(...))`; there is no global validation pipe.
- Services query the database directly through the shared Prisma client. There is no repository layer.
- Several list/search endpoints use raw SQL (`prisma.$queryRaw`) for joins and search filters.

## Data Model & Lifecycle

The source of truth is [`prisma/schema.prisma`](./prisma/schema.prisma). The API currently has one standalone account table and one citizen table with six screening tables.

### Entity relationship diagram

```mermaid
erDiagram
    users {
        string id PK
        string username UK
        string password
        string fullname
        datetime created_at
        datetime expires_at
        string rt_hash
    }

    warga {
        string id PK
        string no_kk
        string nik UK
        string nama
        string jenis_kelamin
        date tanggal_lahir
        string alamat_ktp
        string alamat_tinggal
        decimal bb_lahir
        decimal pb_lahir
        string kategori
        string golongan_darah
        int anak_ke
        datetime created_at
    }

    periksa_balita {
        string id PK
        string warga_id FK
        date tanggal_survey
        string periode_survey
        string tipe_kunjungan
        int usia_bulan
        decimal bb_terkini
        decimal pb_terkini
        decimal lika
        decimal lila
        string kategori_lika
        string kategori_lila
    }

    periksa_pra_sekolah {
        string id PK
        string warga_id FK
        date tanggal_survey
        string periode_survey
        string tipe_kunjungan
        decimal berat_badan
        decimal tinggi_badan
        decimal lika
        string kategori_lika
        decimal lingkar_perut
        decimal nilai_imt
        string keterangan_imt
    }

    periksa_remaja {
        string id PK
        string warga_id FK
        date tanggal_survey
        string periode_survey
        string tipe_kunjungan
        decimal berat_badan
        decimal tinggi_badan
        decimal lila
        string kategori_lila
        decimal lingkar_perut
        decimal nilai_imt
        string keterangan_imt
    }

    periksa_dewasa {
        string id PK
        string warga_id FK
        date tanggal_survey
        string periode_survey
        string tipe_kunjungan
        decimal berat_badan
        decimal tinggi_badan
        decimal lila
        string kategori_lila
        decimal lingkar_perut
        decimal nilai_imt
        string keterangan_imt
        string kb
    }

    periksa_lansia {
        string id PK
        string warga_id FK
        date tanggal_survey
        string periode_survey
        string tipe_kunjungan
        decimal berat_badan
        decimal tinggi_badan
        decimal lila
        string kategori_lila
        decimal lingkar_perut
        decimal nilai_imt
        string keterangan_imt
    }

    periksa_ibu_hamil {
        string id PK
        string warga_id FK
        date tanggal_survey
        string periode_survey
        string tipe_kunjungan
        decimal berat_badan
        decimal tinggi_badan
        decimal lila
        string kategori_lila
        int usia_kandungan
        int systolic
        int diastolic
    }

    warga ||--o{ periksa_balita : "has"
    warga ||--o{ periksa_pra_sekolah : "has"
    warga ||--o{ periksa_remaja : "has"
    warga ||--o{ periksa_dewasa : "has"
    warga ||--o{ periksa_lansia : "has"
    warga ||--o{ periksa_ibu_hamil : "has"
```

> `users` has no foreign-key relation to `warga` or any screening table. Screens are currently not attributed to the staff account that created them.

### Enumerations

| Enum                       | Values                                                                                      |
| -------------------------- | ------------------------------------------------------------------------------------------- |
| `warga_jenis_kelamin`      | `L`, `P`                                                                                    |
| `warga_kategori`           | `Ibu_Hamil`, `Balita`, `Anak_Pra_Sekolah`, `Usia_Sekolah___Remaja`, `Usia_Dewasa`, `Lansia` |
| `periksa_*_tipe_kunjungan` | `Datang_Langsung`, `Kunjungan_Rumah` (one enum per screening table)                         |

### Relationships and deletion behavior

- Each screening row belongs to exactly one `warga` through `warga_id`.
- All screening relations use `onDelete: Cascade` and `onUpdate: Restrict`.
- Deleting a `warga` therefore deletes all of that citizen's screening records.
- Deleting a single screening record removes only that row.

### Screening lifecycle

There is no order, payment, or status workflow in this repository. The implemented lifecycle is:

```mermaid
flowchart LR
    A["Create warga with kategori"] --> B{"kategori"}
    B --> C["POST /balita/:nik/screening"]
    B --> D["POST /prasekolah/:nik/screening"]
    B --> E["POST /remaja/:nik/screening"]
    B --> F["POST /dewasa/:nik/screening"]
    B --> G["POST /lansia/:nik/screening"]
    B --> H["POST /ibuhamil/:nik/screening"]
    C --> I["Calculated fields stored"]
    D --> I
    E --> I
    F --> I
    G --> I
    H --> I
    I --> J["Read via GET list/detail endpoints"]
    J --> K["Delete screening or citizen"]
```

### Calculated fields by category

| Category                | Stored calculations                            | WHO reference implemented                                               |
| ----------------------- | ---------------------------------------------- | ----------------------------------------------------------------------- |
| `Balita`                | `kategori_lika`, `kategori_lila`               | Head circumference-for-age (0–60 months); MUAC cut-offs for toddlers.   |
| `Anak_Pra_Sekolah`      | `nilai_imt`, `keterangan_imt`, `kategori_lika` | WHO 2006 BMI-for-age (36 to <60 months); head circumference-for-age.    |
| `Usia_Sekolah___Remaja` | `nilai_imt`, `keterangan_imt`, `kategori_lila` | WHO 2007 BMI-for-age (60 to <228 months); adult MUAC cut-offs by sex.   |
| `Usia_Dewasa`           | `nilai_imt`, `keterangan_imt`, `kategori_lila` | Fixed WHO adult BMI cut-offs; adult MUAC cut-offs by sex.               |
| `Lansia`                | `nilai_imt`, `keterangan_imt`, `kategori_lila` | Fixed WHO adult BMI cut-offs; adult MUAC cut-offs by sex.               |
| `Ibu_Hamil`             | `kategori_lila`                                | Pregnant-women MUAC cut-offs (`< 23.5 cm` = `KEK`, otherwise `Normal`). |

Notes:

- `periksa_balita` contains optional columns `kategori_pb_u`, `label_pb_u`, `kategori_bb_u`, `label_bb_u`, `kategori_bb_tb`, and `label_bb_tb`, but the current create endpoint does not populate them.
- The BMI implementations return `zScore`, `umurBulan`, and `metode`, but only `nilai_imt` and `keterangan_imt` are persisted.
- LIKA is limited to ages 0–60 months. LILA for adolescents/adults/elderly requires a valid sex value.
- Input validation rejects zero, negative, and non-finite measurements.

## API Reference

### Base URL

```text
http://localhost:9999/v1/api
```

The port comes from `PORT` (default `3000`; the local `.env` uses `9999`). The global prefix `/v1/api` is set in `src/main.ts`.

### Authentication and authorization columns

- **Authentication: `No`** — no guard is applied.
- **Authentication: `Access cookie`** — `CookiesChecker` requires a valid signed `access_token` cookie.
- **Authentication: `Refresh cookie`** — the handler reads a signed `refresh_token` cookie directly and does not use `CookiesChecker`.
- **Authorization:** there is **no role or ownership authorization**. Every authenticated account can access every protected endpoint. The only distinction is authenticated vs. unauthenticated.

### Response conventions

Successful controller responses wrap results with a helper and include a `status_code` body field:

```json
{
  "data": {},
  "status_code": 200
}
```

Paginated list responses use `jsonList`:

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "take": 10,
    "total": 0,
    "total_pages": 0
  },
  "status_code": 200
}
```

Errors use the NestJS default exception shape. Zod failures return the issue array as `message`:

```json
{
  "statusCode": 400,
  "message": [
    {
      "path": ["password"],
      "message": "Too small: expected string to have >=8 characters"
    }
  ],
  "error": "Bad Request"
}
```

Important status-code detail: the helper's `status_code` field does **not** change the HTTP status. NestJS defaults `POST` to HTTP `201` and other verbs to HTTP `200`. Therefore `POST /auth/login` returns HTTP `201` even though its body contains `"status_code": 200`.

### Status codes

| Status | Used for                                                                                                                                                                                     |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `200`  | Successful `GET`, `PATCH`, and `DELETE`; successful token refresh.                                                                                                                           |
| `201`  | Successful `POST` handlers (NestJS default), including register, login, create warga, and create screening.                                                                                  |
| `400`  | Zod validation failure or a domain rule such as an empty name, same password, or uncomputable category.                                                                                      |
| `401`  | Missing access cookie, wrong login password, missing refresh cookie, database-recorded refresh expiry, or refresh-hash mismatch. Malformed/expired JWTs are not caught and surface as `500`. |
| `403`  | Guard fallback when a verified token does not produce a user object (not normally reachable).                                                                                                |
| `404`  | Unknown user, unknown citizen, missing screening, or empty screening list.                                                                                                                   |
| `409`  | Duplicate username/NIK or citizen category conflict.                                                                                                                                         |
| `500`  | Unhandled Prisma or other runtime errors.                                                                                                                                                    |
| `429`  | Not used — there is no rate limiter.                                                                                                                                                         |

### Shared screening list parameters

All screening list endpoints (`/balita`, `/prasekolah`, `/remaja`, `/dewasa`, `/lansia`, `/ibuhamil`) use the same query shape:

| Parameter | Type    | Default | Rules                                                      |
| --------- | ------- | ------- | ---------------------------------------------------------- |
| `q`       | string  | —       | Optional; trimmed and matched against citizen name or NIK. |
| `tipe`    | enum    | —       | Optional `Datang_Langsung` / `Kunjungan_Rumah` filter.     |
| `page`    | integer | `1`     | Minimum 1.                                                 |
| `take`    | integer | `10`    | 1–100.                                                     |

Successful responses use `jsonList` (`data`, `meta`, `status_code`). When no rows match, these list endpoints return `404` with a module-specific “still empty” message instead of an empty `200` page.

### Authentication and tokens

| Method   | Endpoint                      | Authentication | Authorization          | Description                                                       |
| -------- | ----------------------------- | -------------- | ---------------------- | ----------------------------------------------------------------- |
| `POST`   | `/v1/api/auth`                | No             | —                      | Register an account.                                              |
| `POST`   | `/v1/api/auth/login`          | No             | —                      | Log in and set access/refresh cookies.                            |
| `GET`    | `/v1/api/auth`                | Access cookie  | Any authenticated user | List all accounts.                                                |
| `GET`    | `/v1/api/auth/me`             | Access cookie  | Any authenticated user | Return the identity encoded in the access token.                  |
| `PATCH`  | `/v1/api/auth/name`           | Access cookie  | Any authenticated user | Update `fullname`, issue new tokens, and rotate the refresh hash. |
| `PATCH`  | `/v1/api/auth/current`        | Access cookie  | Any authenticated user | Change the account password.                                      |
| `DELETE` | `/v1/api/auth/current`        | Access cookie  | Any authenticated user | Log out and invalidate the refresh token.                         |
| `DELETE` | `/v1/api/auth/delete_account` | Access cookie  | Any authenticated user | Delete the account and clear cookies.                             |
| `GET`    | `/v1/api/token`               | Refresh cookie | —                      | Rotate the access and refresh tokens.                             |

#### `POST /auth` — register

Request body:

| Field      | Type   | Rules                                              |
| ---------- | ------ | -------------------------------------------------- |
| `email`    | string | Must be a valid email; stored as `users.username`. |
| `password` | string | Minimum 8 characters.                              |
| `fullname` | string | Minimum 3 characters.                              |

Response `201`: `{ "data": { "id", "username", "fullname", "created_at" }, "status_code": 201 }`. Returns `409` when the email is already registered.

#### `POST /auth/login` — login

Request body:

| Field      | Type   | Rules                 |
| ---------- | ------ | --------------------- |
| `email`    | string | Valid email.          |
| `password` | string | Minimum 8 characters. |

Sets signed `access_token` (15-minute `maxAge`) and `refresh_token` (7-day `maxAge`) cookies. Returns `201` with the public account data. Returns `404` if the email does not exist and `401` if the password is wrong.

#### `GET /auth`, `GET /auth/me`

- `GET /auth` returns all users with `id`, `username`, `fullname`, and `created_at`.
- `GET /auth/me` returns the token claims as `{ id, username, fullname }`; it does not re-read the database.

#### `PATCH /auth/name`

Request body:

| Field      | Type   | Rules                                                             |
| ---------- | ------ | ----------------------------------------------------------------- |
| `fullname` | string | Required by Zod; the service additionally rejects an empty value. |

The service updates the name, signs a new access/refresh pair, writes the new cookies, and replaces `users.rt_hash` and `users.expires_at`.

#### `PATCH /auth/current` — change password

Request body:

| Field          | Type   | Rules                                                        |
| -------------- | ------ | ------------------------------------------------------------ |
| `password_old` | string | Minimum 8 characters; must match the current password.       |
| `password`     | string | Minimum 8 characters; must differ from the current password. |

Returns `{ "data": "Password changed successfully", "status_code": 200 }`. Existing tokens are not rotated by this endpoint.

#### `DELETE /auth/current` — logout

Clears `rt_hash` and `expires_at` in the database and clears the `access_token`/`refresh_token` cookies. Returns `{ "data": "Cookies cleared successfully", "status_code": 200 }`.

#### `DELETE /auth/delete_account`

Deletes the authenticated `users` row and clears both cookies. Returns `{ "data": "Account deleted successfully", "status_code": 200 }`.

#### `GET /token` — refresh

Requires the signed `refresh_token` cookie. The service verifies the JWT, looks up the user, checks `expires_at`, verifies the presented token against `rt_hash` with Argon2, then issues and stores a new token pair. A missing cookie returns `401`; a database-recorded expiry or hash mismatch returns `401`; an absent user/hash returns `404`. JWT verification errors (malformed or JWT-expired tokens) are not caught and currently surface as `500`.

### Citizens (`warga`)

| Method   | Endpoint             | Authentication | Authorization          | Description                                 |
| -------- | -------------------- | -------------- | ---------------------- | ------------------------------------------- |
| `POST`   | `/v1/api/warga`      | Access cookie  | Any authenticated user | Create a citizen.                           |
| `GET`    | `/v1/api/warga`      | Access cookie  | Any authenticated user | Search citizens by name, NIK, or KK number. |
| `GET`    | `/v1/api/warga/:nik` | Access cookie  | Any authenticated user | Get a citizen by NIK.                       |
| `DELETE` | `/v1/api/warga/:id`  | Access cookie  | Any authenticated user | Delete a citizen by UUID.                   |

#### Create citizen body

| Field            | Type    | Rules                                   |
| ---------------- | ------- | --------------------------------------- |
| `no_kk`          | string  | Minimum 1 character.                    |
| `nik`            | string  | Minimum 1 character; unique.            |
| `nama`           | string  | Minimum 1 character.                    |
| `jenis_kelamin`  | enum    | `L` or `P`.                             |
| `tanggal_lahir`  | date    | Coerced to a date.                      |
| `alamat_ktp`     | string  | Any string.                             |
| `alamat_tinggal` | string  | Any string.                             |
| `kategori`       | enum    | One of the six `warga_kategori` values. |
| `golongan_darah` | string  | Optional.                               |
| `anak_ke`        | integer | Optional; coerced to an integer.        |
| `bb_lahir`       | number  | Positive.                               |
| `pb_lahir`       | number  | Positive.                               |

Domain rules:

- Duplicate NIK → `409`.
- `Ibu_Hamil` with `jenis_kelamin = "L"` → `409`.
- `Balita` must be between 0 and 59 months old at creation time → otherwise `409`.

#### Search query

| Parameter | Type    | Default      | Rules                                                            |
| --------- | ------- | ------------ | ---------------------------------------------------------------- |
| `q`       | string  | — (required) | Trimmed search text; matched against `nama`, `nik`, and `no_kk`. |
| `page`    | integer | `1`          | Minimum 1.                                                       |
| `take`    | integer | `10`         | 1–100.                                                           |

Search results are returned newest-first by `created_at`. An empty result set returns `200` with an empty `data` array.

#### `GET /warga/:nik`

Returns the full `warga` record or `404` if not found.

#### `DELETE /warga/:id`

Returns `{ "data": { "message": "Data warga berhasil dihapus" }, "status_code": 200 }`. Because of cascading foreign keys, all screening records for that citizen are removed too. Unknown ID → `404`.

### Toddler screening (`balita`)

| Method   | Endpoint                        | Authentication | Authorization          | Description                                       |
| -------- | ------------------------------- | -------------- | ---------------------- | ------------------------------------------------- |
| `GET`    | `/v1/api/balita`                | Access cookie  | Any authenticated user | List toddler screenings.                          |
| `GET`    | `/v1/api/balita/:nik`           | Access cookie  | Any authenticated user | Get a toddler citizen with all screening records. |
| `POST`   | `/v1/api/balita/:nik/screening` | Access cookie  | Any authenticated user | Create a toddler screening.                       |
| `DELETE` | `/v1/api/balita/screening/:id`  | Access cookie  | Any authenticated user | Delete a toddler screening.                       |

#### Create body

| Field            | Type    | Rules                                   |
| ---------------- | ------- | --------------------------------------- |
| `tanggal_survey` | date    | Coerced to a date.                      |
| `periode_survey` | string  | Required.                               |
| `tipe_kunjungan` | enum    | `Datang_Langsung` or `Kunjungan_Rumah`. |
| `usia_bulan`     | integer | Coerced integer.                        |
| `bb_terkini`     | number  | Positive.                               |
| `pb_terkini`     | number  | Positive.                               |
| `lika`           | number  | Positive.                               |
| `lila`           | number  | Positive.                               |

The citizen must exist with `kategori = Balita`; otherwise `404`. The service calculates `kategori_lika` (WHO 2006) and `kategori_lila` (toddler MUAC). The response is the raw `periksa_balita` row with HTTP `201`.

#### List query

Uses the [shared screening list parameters](#shared-screening-list-parameters). An empty list returns `404` with `"Data Balita masih kosong"`, not an empty `200` response.

#### `GET /balita/:nik`

Returns the `warga` record (with `kategori = Balita`) and its `periksa_balita` rows ordered by newest survey date.

#### `DELETE /balita/screening/:id`

Returns `{ "data": { "message": "Screening balita berhasil dihapus" }, "status_code": 200 }`; unknown ID → `404`.

### Preschool screening (`prasekolah`)

| Method   | Endpoint                            | Authentication | Authorization          | Description                                           |
| -------- | ----------------------------------- | -------------- | ---------------------- | ----------------------------------------------------- |
| `GET`    | `/v1/api/prasekolah`                | Access cookie  | Any authenticated user | List preschool screenings.                            |
| `GET`    | `/v1/api/prasekolah/:nik`           | Access cookie  | Any authenticated user | Get the latest preschool screening summary for a NIK. |
| `POST`   | `/v1/api/prasekolah/:nik/screening` | Access cookie  | Any authenticated user | Create a preschool screening.                         |
| `DELETE` | `/v1/api/prasekolah/screening/:id`  | Access cookie  | Any authenticated user | Delete a preschool screening.                         |

#### Create body

| Field            | Type   | Rules                                   |
| ---------------- | ------ | --------------------------------------- |
| `tanggal_survey` | date   | Coerced to a date.                      |
| `periode_survey` | string | Required.                               |
| `tipe_kunjungan` | enum   | `Datang_Langsung` or `Kunjungan_Rumah`. |
| `berat_badan`    | number | Positive and finite.                    |
| `tinggi_badan`   | number | Positive and finite.                    |
| `lika`           | number | Positive.                               |
| `lingkar_perut`  | number | Positive.                               |

The citizen must exist with `kategori = Anak_Pra_Sekolah`; otherwise `404`. The service calculates `nilai_imt`/`keterangan_imt` with WHO 2006 BMI-for-age and `kategori_lika`.

#### `GET /prasekolah/:nik`

Returns a summary built from the latest matching row: `id`, `warga_id`, `tanggal_survey`, `periode_survey`, `tipe_kunjungan`, `berat_badan`, `tinggi_badan`, `lika`, and a nested `warga` object. It does not include `kategori_lika`, `lingkar_perut`, `nilai_imt`, or `keterangan_imt`.

#### Delete

Returns `{ "data": { "message": "Screening pra sekolah berhasil dihapus" }, "status_code": 200 }`; unknown ID → `404`.

### Adolescent screening (`remaja`)

| Method   | Endpoint                        | Authentication | Authorization          | Description                     |
| -------- | ------------------------------- | -------------- | ---------------------- | ------------------------------- |
| `GET`    | `/v1/api/remaja`                | Access cookie  | Any authenticated user | List adolescent screenings.     |
| `POST`   | `/v1/api/remaja/:nik/screening` | Access cookie  | Any authenticated user | Create an adolescent screening. |
| `DELETE` | `/v1/api/remaja/screening/:id`  | Access cookie  | Any authenticated user | Delete an adolescent screening. |

Create body: `tanggal_survey` (date), `periode_survey` (string), `tipe_kunjungan` (enum), `berat_badan`, `tinggi_badan`, `lila`, and `lingkar_perut` (all positive/finite).

The citizen must exist with `kategori = Usia_Sekolah___Remaja`; otherwise `404`. The service calculates WHO 2007 BMI-for-age and adolescent MUAC (`kategori_lila`).

There is **no** `GET /remaja/:nik` endpoint in the current implementation.

Delete returns `{ "data": { "message": "Screening remaja berhasil dihapus" }, "status_code": 200 }`; unknown ID → `404`.

### Adult screening (`dewasa`)

| Method   | Endpoint                        | Authentication | Authorization          | Description                                      |
| -------- | ------------------------------- | -------------- | ---------------------- | ------------------------------------------------ |
| `GET`    | `/v1/api/dewasa`                | Access cookie  | Any authenticated user | List adult screenings.                           |
| `GET`    | `/v1/api/dewasa/:nik`           | Access cookie  | Any authenticated user | Get an adult citizen with all screening records. |
| `POST`   | `/v1/api/dewasa/:nik/screening` | Access cookie  | Any authenticated user | Create an adult screening.                       |
| `DELETE` | `/v1/api/dewasa/screening/:id`  | Access cookie  | Any authenticated user | Delete an adult screening.                       |

Create body: `tanggal_survey` (date), `periode_survey` (string), `tipe_kunjungan` (enum), `berat_badan`, `tinggi_badan`, `lila`, and `lingkar_perut` (all positive/finite).

The service calculates fixed WHO adult BMI cut-offs and adult MUAC by sex. The create lookup uses `nik` only and does **not** enforce `kategori = Usia_Dewasa`; the detail lookup does enforce that category.

Delete returns `{ "data": { "message": "Screening dewasa berhasil dihapus" }, "status_code": 200 }`; unknown ID → `404`.

### Elderly screening (`lansia`)

| Method   | Endpoint                        | Authentication | Authorization          | Description                  |
| -------- | ------------------------------- | -------------- | ---------------------- | ---------------------------- |
| `GET`    | `/v1/api/lansia`                | Access cookie  | Any authenticated user | List elderly screenings.     |
| `POST`   | `/v1/api/lansia/:nik/screening` | Access cookie  | Any authenticated user | Create an elderly screening. |
| `DELETE` | `/v1/api/lansia/screening/:id`  | Access cookie  | Any authenticated user | Delete an elderly screening. |

Create body: `tanggal_survey` (date), `periode_survey` (string), `tipe_kunjungan` (enum), `berat_badan`, `tinggi_badan`, `lila`, and `lingkar_perut` (all positive/finite).

The citizen must exist with `kategori = Lansia`; otherwise `404`. The service calculates fixed WHO adult BMI cut-offs and elderly MUAC by sex.

There is **no** `GET /lansia/:nik` endpoint in the current implementation.

Delete returns `{ "data": { "message": "Screening Lansia berhasil dihapus" }, "status_code": 200 }`; unknown ID → `404`.

### Pregnant-women screening (`ibuhamil`)

| Method   | Endpoint                          | Authentication | Authorization          | Description                        |
| -------- | --------------------------------- | -------------- | ---------------------- | ---------------------------------- |
| `GET`    | `/v1/api/ibuhamil`                | Access cookie  | Any authenticated user | List pregnant-women screenings.    |
| `POST`   | `/v1/api/ibuhamil/:nik/screening` | Access cookie  | Any authenticated user | Create a pregnant-women screening. |
| `DELETE` | `/v1/api/ibuhamil/screening/:id`  | Access cookie  | Any authenticated user | Delete a pregnant-women screening. |

Create body:

| Field            | Type   | Rules                                   |
| ---------------- | ------ | --------------------------------------- |
| `tanggal_survey` | date   | Coerced to a date.                      |
| `periode_survey` | string | Required.                               |
| `tipe_kunjungan` | enum   | `Datang_Langsung` or `Kunjungan_Rumah`. |
| `berat_badan`    | number | Positive and finite.                    |
| `tinggi_badan`   | number | Positive and finite.                    |
| `lila`           | number | Positive.                               |
| `usia_kandungan` | number | Positive; not coerced.                  |
| `systolic`       | number | Positive; not coerced.                  |
| `diastolic`      | number | Positive; not coerced.                  |

The citizen must exist with `kategori = Ibu_Hamil`; otherwise `404`. The service stores pregnant-women MUAC (`< 23.5 cm` = `KEK`).

There is **no** `GET /ibuhamil/:nik` endpoint in the current implementation.

Delete returns `{ "data": { "message": "Screening Ibu hamil berhasil dihapus" }, "status_code": 200 }`; unknown ID → `404`.

### cURL examples

Register:

```bash
curl -i -X POST http://localhost:9999/v1/api/auth \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "secret123",
    "fullname": "Admin Posyandu"
  }'
```

Log in and store cookies:

```bash
curl -i -c cookies.txt -X POST http://localhost:9999/v1/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "secret123"
  }'
```

Create a citizen:

```bash
curl -i -b cookies.txt -X POST http://localhost:9999/v1/api/warga \
  -H "Content-Type: application/json" \
  -d '{
    "no_kk": "3201010101010001",
    "nik": "3201010101010002",
    "nama": "Budi Santoso",
    "jenis_kelamin": "L",
    "tanggal_lahir": "2024-01-15",
    "alamat_ktp": "Jl. Contoh No. 1",
    "alamat_tinggal": "Jl. Contoh No. 1",
    "kategori": "Balita",
    "golongan_darah": "O",
    "anak_ke": 1,
    "bb_lahir": 3.2,
    "pb_lahir": 50.1
  }'
```

Create a toddler screening:

```bash
curl -i -b cookies.txt -X POST \
  http://localhost:9999/v1/api/balita/3201010101010002/screening \
  -H "Content-Type: application/json" \
  -d '{
    "tanggal_survey": "2026-01-15",
    "periode_survey": "2026-01",
    "tipe_kunjungan": "Datang_Langsung",
    "usia_bulan": 24,
    "bb_terkini": 12.1,
    "pb_terkini": 87.5,
    "lika": 47.2,
    "lila": 14.1
  }'
```

Refresh tokens:

```bash
curl -i -b cookies.txt -c cookies.txt http://localhost:9999/v1/api/token
```

Log out:

```bash
curl -i -b cookies.txt -X DELETE http://localhost:9999/v1/api/auth/current
```

> Cookies are issued with `Secure`. Browser-based cookie flows therefore need HTTPS (or a TLS-terminating reverse proxy); plain HTTP is acceptable only for local tooling that can handle secure cookies.

## Authentication & Security

### Token model

| Property     | Access token                                                         | Refresh token                                               |
| ------------ | -------------------------------------------------------------------- | ----------------------------------------------------------- |
| Algorithm    | HS256                                                                | HS256                                                       |
| Lifetime     | 15 minutes                                                           | 7 days                                                      |
| Cookie name  | `access_token`                                                       | `refresh_token`                                             |
| Cookie flags | `httpOnly`, `secure`, `sameSite: "lax"`, `path: "/"`, `signed: true` | Same                                                        |
| Payload      | `sub`, `email`, `fullname`, `exp`, `iat`                             | Same                                                        |
| Verification | `CookiesChecker` verifies JWT and signature                          | `GET /token` verifies JWT, database expiry, and Argon2 hash |

Both tokens are signed with the same `SECRET`. Cookies are signed with `cookie-parser(SECRET)` and read from `req.signedCookies`.

### Refresh token storage and rotation

- `users.rt_hash` stores an Argon2 hash of the current refresh token.
- `users.expires_at` stores the refresh-token expiry timestamp.
- Login signs a new pair and replaces `rt_hash`/`expires_at`.
- `GET /token` verifies the stored hash, then rotates both tokens and replaces `rt_hash`/`expires_at`.
- `PATCH /auth/name` also rotates both tokens and replaces `rt_hash`/`expires_at`.
- Logout sets `rt_hash` and `expires_at` to `null`.
- Account deletion removes the user row.

Because only one hash is stored per user, a new login invalidates the previous refresh token for that account.

### Password hashing

Passwords are hashed with the `argon2` library using `memoryCost: 65536` and `timeCost: 3`. The library's default variant is used. The same Argon2 parameters are used for refresh-token hashes.

### Validation

Zod schemas are applied per route:

- Register: valid email, password ≥ 8 characters, fullname ≥ 3 characters.
- Login: valid email, password ≥ 8 characters.
- Change name: `fullname` is required by the schema (`z.string()`), and the service rejects an empty string.
- Change password: `password_old` and `password` are each ≥ 8 characters; the new password must differ from the old one.
- Citizen and screening schemas validate required fields, enums, positive measurements, and pagination bounds.

`ZodValidationPipe` throws `BadRequestException(result.error.issues)`, so validation failures produce HTTP `400` with the issue array as `message`.

### Authentication guard

`CookiesChecker`:

1. Reads `req.signedCookies.access_token`.
2. Rejects missing tokens with `401`.
3. Verifies the JWT with `SECRET`. Verification is not wrapped in a try/catch, so a malformed or JWT-expired token throws an unhandled error and surfaces as `500`.
4. Rejects falsy verification results with `403`.
5. Sets `req.user = { id: sub, username: email, fullname }`.

The guard does not query the database. A valid access token therefore remains usable until its 15-minute expiry, even if the account is deleted or the password changes.

### Authorization

There is **no RBAC, owner role, employee role, or ownership check** in this repository. All protected endpoints are available to every authenticated account.

### Rate limiting and CORS

- **Rate limiting is not implemented.** No rate-limiter package, middleware, or `429` handling is present.
- CORS is enabled with `credentials: true` and no explicit origin allow-list. The application reflects the requesting origin; configure a reverse proxy or add an origin allow-list before exposing it publicly.
- `NODE_ENV`, `CORS_ORIGIN_DEV`, `CORS_ORIGIN_PROD`, and `TRUSTED_PROXIES` are **not** read by the current code.

### Security recommendations

- Always serve the API over HTTPS because cookies are marked `Secure`.
- Keep `.env` out of version control (it is gitignored).
- Use a long, random `SECRET` and rotate it if leakage is suspected. Rotating `SECRET` invalidates all signed cookies and JWTs.
- Add rate limiting and role-based authorization before production use.
- Invalidate outstanding access tokens (or shorten their lifetime further) when deleting an account, changing a password, or logging out.

## Environment Variables

`src/lib/env.ts` loads `.env` through `dotenv/config` and validates required variables at startup.

| Variable            | Required | Default | Used by                                          | Notes                                                                                        |
| ------------------- | -------- | ------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| `DATABASE_URL`      | Yes      | —       | `prisma7.config.ts`, `src/lib/env.ts`            | Prisma CLI datasource URL. The runtime adapter uses the individual `DATABASE_*` variables.   |
| `DATABASE_HOST`     | Yes      | —       | MariaDB adapter                                  | Database host.                                                                               |
| `DATABASE_PORT`     | Yes      | —       | `src/lib/env.ts`                                 | Parsed as a number. The adapter configuration currently does not pass this value explicitly. |
| `DATABASE_USER`     | Yes      | —       | MariaDB adapter                                  | Database user.                                                                               |
| `DATABASE_PASSWORD` | Yes      | —       | MariaDB adapter                                  | Database password.                                                                           |
| `DATABASE_NAME`     | Yes      | —       | MariaDB adapter                                  | Database name.                                                                               |
| `SECRET`            | Yes      | —       | JWT signing, cookie signing, `src/lib/secret.ts` | Shared secret for HS256 JWTs and signed cookies.                                             |
| `PORT`              | No       | `3000`  | `src/main.ts`                                    | HTTP listen port. The local `.env` uses `9999`.                                              |

Variables mentioned by the scaffold but **not implemented**: `NODE_ENV`, `PORT_DEV`, `CORS_ORIGIN_DEV`, `CORS_ORIGIN_PROD`, and `TRUSTED_PROXIES`.

### `.env.example`

There is no `.env.example` file in the repository yet. A minimal example based on the actual environment loader is:

```dotenv
DATABASE_URL="mysql://root:root@127.0.0.1:3306/posyandu"
DATABASE_HOST=localhost
DATABASE_PORT=3306
DATABASE_USER=root
DATABASE_NAME=posyandu
DATABASE_PASSWORD=root
SECRET="replace-with-a-long-random-secret"
PORT=9999
```

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/) (the repository includes `bun.lock` and uses `bunx --bun` in Prisma scripts).
- MySQL or MariaDB with a database that matches [`prisma/schema.prisma`](./prisma/schema.prisma).
- An existing schema or dump. The repository does **not** contain `prisma/migrations`; the provided workflow is `prisma db pull` for an existing database.

### Installation

```bash
bun install
```

Create `.env` in the project root using the example above and fill in real credentials. Do not commit it.

### Generate the Prisma client

`src/generated/` is gitignored, so the client must be generated locally:

```bash
bun run prisma:generate
```

If your database already exists and you want to refresh `schema.prisma` from it:

```bash
bun run prisma:pull
```

If you are starting from an empty database, apply `prisma/schema.prisma` with the Prisma CLI (for example, `bunx --bun prisma db push`) or import an existing SQL dump. No database migration files are included.

### Type-check

```bash
bun run check
```

### Run in development (watch mode)

```bash
bun run start:dev
```

### Verify the API

With `PORT=9999`, the base URL is:

```text
http://localhost:9999/v1/api
```

The application does not expose a root or health-check route, so a request to `/` returns `404`. Use one of the documented endpoints, such as `POST /v1/api/auth`.

### Production-style start

```bash
bun run build
bun run start:prod
```

`start:prod` runs `node dist/main` and therefore requires a successful build.

### `start` vs `start:dev`

| Command               | Behavior                                                              |
| --------------------- | --------------------------------------------------------------------- |
| `bun run start`       | Runs `tsc --noEmit`, then starts Nest once without file watching.     |
| `bun run start:dev`   | Runs `tsc --noEmit`, then starts Nest with `--watch` for development. |
| `bun run start:debug` | Starts Nest with `--debug --watch`.                                   |
| `bun run start:prod`  | Runs the compiled output with `node dist/main`.                       |

## Scripts

The following scripts are defined in [`package.json`](./package.json):

| Script            | Command                                      | Description                                                                                      |
| ----------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `build`           | `nest build`                                 | Compile the application to `dist/`.                                                              |
| `prisma:generate` | `bunx --bun prisma generate`                 | Generate Prisma Client into `src/generated/`.                                                    |
| `prisma:pull`     | `bunx --bun prisma db pull`                  | Introspect an existing database into `prisma/schema.prisma`.                                     |
| `deploy`          | `nest deploy`                                | Invokes the Nest CLI deploy command. No deployment configuration is included in this repository. |
| `start`           | `tsc --noEmit && nest start`                 | Type-check, then start once.                                                                     |
| `check`           | `tsc --noEmit`                               | Type-check without emitting files.                                                               |
| `start:dev`       | `tsc --noEmit && nest start --watch`         | Type-check, then start in watch mode.                                                            |
| `start:debug`     | `nest start --debug --watch`                 | Start with the Node inspector and watch mode.                                                    |
| `start:prod`      | `node dist/main`                             | Run the compiled application.                                                                    |
| `test`            | `vitest run`                                 | Run all `*.spec.ts` unit tests once.                                                             |
| `test:watch`      | `vitest`                                     | Run unit tests in watch mode.                                                                    |
| `test:cov`        | `vitest run --coverage`                      | Run unit tests with V8 coverage.                                                                 |
| `test:debug`      | `vitest --inspect-brk --no-file-parallelism` | Debug unit tests.                                                                                |
| `test:e2e`        | `vitest run --config ./vitest.config.e2e.ts` | Run `*.e2e-spec.ts` tests.                                                                       |

There are no `sh`, `pull`, or `generate` script aliases. Use the names above.

## Testing

- The unit test configuration includes `**/*.spec.ts`.
- Current unit coverage is focused on the anthropometric calculators:
  - `src/lib/imt/imt-dewasa.spec.ts`
  - `src/lib/imt/imt-lansia.spec.ts`
  - `src/lib/imt/imt-pra-sekolah.spec.ts`
  - `src/lib/imt/imt-remaja.spec.ts`
  - `src/lib/imt/imt-router.spec.ts`
- Local verification on this checkout: **5 test files, 29 tests passing**.
- There are no database-backed tests for auth, warga, or screening modules, and no `test/test-util.ts` helper.
- There is no `.env.test` file. The E2E scaffold imports `AppModule` and therefore requires the normal environment variables and a reachable database.

Run the unit suite:

```bash
bun run test
```

Watch mode and coverage:

```bash
bun run test:watch
bun run test:cov
```

### E2E status

`test/app.e2e-spec.ts` is a leftover Nest scaffold test. It expects `GET /` to return `200 "Hello World!"`, but the application has no root route and uses the `/v1/api` prefix. Running `bun run test:e2e` currently fails with `404 Not Found`. The E2E suite should be rewritten against the actual endpoints before it is treated as a regression gate.

## Background Jobs

**Not implemented.** There is no scheduler, cron job, queue, worker, or background-task package in the current dependency list. All calculations and database writes happen synchronously during HTTP requests.

The scaffold's “express order deadline extender” job is not applicable to this project and is not present in the codebase.

## Error Handling & Logging

### Error handling

- There is no custom global exception filter, global validation pipe, or Prisma error mapper.
- NestJS's built-in exception layer handles:
  - `HttpException` subclasses such as `BadRequestException` and explicit `HttpException` calls.
  - `ZodValidationPipe` failures, which become `400 Bad Request` with the Zod issue array.
  - Unknown runtime errors, which become `500 Internal Server Error`.
- `PrismaClientKnownRequestError` values (for example, a missing row during `update`/`delete`) are not mapped to domain status codes; they surface as unhandled `500` responses.
- Duplicate email and NIK checks are performed manually in services and return `409`.
- Empty list results in several screening modules are treated as `404` rather than an empty page.

### Logging

Winston is configured globally in `src/common/common.module.ts`:

- Console transport only.
- Level `debug`.
- Label `LOGGER`.
- Timestamp and pretty-print formatting.
- Custom format: `timestamp [label] level: message`.

`LogMiddleware` logs each incoming request URL. Services also log operation start/completion messages at `info` level. There is no structured request ID, response status logging, or dedicated error transport.

## Project Conventions

### TypeScript

- ESM only (`"type": "module"`), `module`/`moduleResolution` set to `nodenext`.
- Relative imports use explicit `.js` extensions.
- Strict compiler options:
  - `strict`
  - `noImplicitOverride`
  - `noImplicitReturns`
  - `noUncheckedIndexedAccess`
  - `exactOptionalPropertyTypes`
  - `useUnknownInCatchVariables`
  - `strictPropertyInitialization`
  - `noFallthroughCasesInSwitch`
  - `noUnusedLocals`
  - `noUnusedParameters`
  - `noPropertyAccessFromIndexSignature`
  - `forceConsistentCasingInFileNames`
  - `verbatimModuleSyntax`
- NestJS decorators are enabled.

### Naming and file layout

- One module folder per domain concern.
- Controllers: `*.controller.ts`.
- Services: `*.service.ts`.
- Validation schemas and types: `*.model.ts`.
- Nest modules: `*.module.ts`.
- Shared infrastructure lives in `src/lib/` and `src/common/`.
- Database and JSON field names use `snake_case` (for example, `tanggal_survey`, `fullname`).

### Request/response style

- Controllers stay thin: guards, pipes, service calls, and response helpers.
- Services own domain rules, calculations, and Prisma access.
- Lists use `jsonList`, which emits `data`, `meta`, and `status_code`.
- Single results use `jsonOk`/`jsonOK`; creates use `jsonCreated`.
- Pagination is bounded by Zod schemas (`page >= 1`, `take` 1–100, default 10).
- Search/filter lists use raw SQL joins for citizen fields; detail endpoints use Prisma where practical.

### Data handling

- Measurements are sent as numbers and stored as `Decimal` columns.
- Dates are coerced by Zod and serialized as ISO strings or `YYYY-MM-DD` depending on the helper.
- Derived classifications are computed on the server and persisted; clients do not submit `nilai_imt`, `keterangan_imt`, `kategori_lika`, or `kategori_lila`.
- Response shapes are not fully uniform: some create endpoints return raw Prisma rows, while list endpoints return mapped objects with nested `warga` summaries.

### Commit convention

The repository history follows Conventional Commits (`feat:`, `refactor:`, `docs:`, `style:`, `chore:`). There is no `.docs/commit.md` file in this checkout; the convention is inferred from the existing git history.

## Deployment

The repository does not include a Dockerfile, Docker Compose file, systemd unit, PM2 configuration, or CI workflow.

A minimal production flow is:

```bash
bun install --frozen-lockfile
bun run prisma:generate
bun run check
bun run build
bun run start:prod
```

Operational notes:

- Put the API behind a reverse proxy that terminates HTTPS, because cookies are marked `Secure`.
- Set `PORT` as required by the process manager. `start:prod` runs `node dist/main`.
- Provide database access through the `DATABASE_*` variables and `DATABASE_URL` for Prisma CLI commands.
- The project has no committed migrations. For an existing database, use `prisma db pull`; for a fresh database, apply the schema or import a dump before starting the API.
- Back up the database and protect `SECRET` and database credentials outside the repository.
- `bun run deploy` (`nest deploy`) is defined but has no repository-side deployment target/configuration.

## Known Limitations & Roadmap

### Known limitations

- **No RBAC or roles.** All authenticated accounts have full access. The scaffold's owner/employee roles are not implemented.
- **No rate limiting.** The scaffold's 5-requests-per-minute rule for auth is not present.
- **No custom global error mapper.** Prisma errors are not translated centrally (for example, `P2002` is handled manually only where services check duplicates).
- **No background jobs or cron scheduler.**
- **No OpenAPI/Swagger specification.**
- **No database migrations.** Only `prisma db pull` is scripted.
- **No `.env.example`, Dockerfile, Docker Compose, or CI workflow.**
- **Limited test coverage.** Unit tests cover IMT calculators only; the E2E scaffold test fails and no auth/warga/screening integration tests exist.
- **Authentication state is token-only.** `CookiesChecker` does not re-check the database, so deleted accounts retain access until the access token expires (up to 15 minutes).
- **JWT errors are not mapped to `401`.** Malformed or JWT-expired access/refresh tokens throw unhandled `jsonwebtoken` errors and return `500` instead of a clean unauthorized response.
- **Password changes do not rotate tokens.** Only login, refresh, and name changes rotate the refresh token.
- **Single active refresh token per account.** A new login invalidates the previous refresh token.
- **Cookie security is always on.** `secure: true` makes browser-based local HTTP testing awkward.
- **Login error differences.** Unknown email returns `404`, while a wrong password returns `401`, which can aid account enumeration.
- **Inconsistent response shapes/status.** Some endpoints return raw Prisma rows; `POST /auth/login` returns HTTP `201` while its body says `status_code: 200`; empty screening lists return `404`.
- **Adult screening category is not enforced on create.** `POST /dewasa/:nik/screening` looks up a citizen by NIK only.
- **Preschool detail response is partial.** `GET /prasekolah/:nik` omits calculated IMT/LIKA fields and returns only a summary.
- **`DATABASE_PORT` is required but not passed to the MariaDB adapter.**
- **`graph.svg` is stale.** It does not include the `lansia` and `ibu_hamil` modules.
- **No root/health endpoint.** `GET /` returns `404`.
- **Notifications and reminders are not available.**
- **No data export or reporting endpoints.**

### Roadmap (not implemented)

- Add role-based authorization and an audit trail for staff actions.
- Add rate limiting to authentication and token endpoints.
- Add a global exception filter and a consistent error envelope.
- Add migrations and a documented fresh-database workflow.
- Add integration/E2E tests for auth, warga, and every screening module.
- Add OpenAPI documentation.
- Add Docker and CI configuration.
- Rotate or revoke tokens after password changes and account deletion.
- Refresh `graph.svg` to include all current modules.
- Add reporting/export endpoints and operational health checks.

## Contributing

1. Create a branch from the main branch.
2. Make focused changes that follow the existing module/controller/service/model structure.
3. Run the local checks before opening a pull request:

   ```bash
   bun run check
   bun run test
   ```

4. Do not commit `.env` or generated Prisma artifacts (`src/generated/` is gitignored).
5. Use Conventional Commit-style messages, matching the existing history.

There is no `CONTRIBUTING.md` or `.docs/commit.md` in this checkout. If you add one, link it here and keep the instructions aligned with `package.json`.

## License

The package is marked `"license": "UNLICENSED"` and `"private": true` in [`package.json`](./package.json). There is no `LICENSE` file in the repository. Treat the code as private unless the project owner states otherwise.

## Author

Author is not declared in `package.json`. Repository history identifies the committer as **saken78 <sakenspot@gmail.com>**.
