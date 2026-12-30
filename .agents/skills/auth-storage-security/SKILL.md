---
name: auth-storage-security
description: Implement Auth.js v5 (Admin Credentials + optional Customer Google OAuth), server-side role guards, external media StorageProvider (Cloudinary/R2), upload validation, CRON_SECRET verification, and /lacak anti-enumeration for NANO STORE.
---

# Skill: Auth, External Storage & Security

Use this skill whenever building or modifying `src/lib/auth.ts`, `src/app/api/auth/**`, `src/app/admin/**` guards, `src/lib/storage/**`, `src/app/api/upload/route.ts`, `src/app/api/cron/expire-orders/route.ts`, or `/lacak`.

## 1. Auth.js v5 (`src/lib/auth.ts`)
- **Providers:**
  - `Credentials` for Admin login (email + password verified against `User.passwordHash` via `bcryptjs` or Node `crypto.scryptSync` with timing-safe compare; reject if `user.role !== "ADMIN"`).
  - `Google` OAuth (optional) for Customer `/akun` login; map role `CUSTOMER` on first sign-in and preserve existing `ADMIN` role if email matches an admin account.
- **Session & JWT Callbacks:**
  - Explicitly propagate `user.id` and `user.role` into the JWT token and `session.user`.
  - Augment NextAuth TypeScript types in `src/types/next-auth.d.ts` (never use `any` casts).
- **Centralized Server Guards (Defense in Depth):**
  - Export `requireAdmin()` and `requireAuth()` helpers from `src/lib/auth.ts` that throw `UnauthorizedError` / `ForbiddenError` from `src/lib/errors.ts`.
  - Enforce `requireAdmin()` in **every** `/admin` layout/page, every admin Server Action (`src/actions/admin-*.ts`), and every admin Route Handler — never rely solely on middleware or hiding UI buttons.

## 2. External Media Storage (`src/lib/storage/`) — Zero Local Writes
- **Never** write uploaded files to `public/` or local disk (Vercel filesystem is read-only, and VPS migration must require zero file moves).
- Define a `StorageProvider` interface in `src/lib/storage/types.ts`:
  ```ts
  export interface UploadResult {
    url: string;
    publicId: string;
    width?: number;
    height?: number;
    bytes: number;
  }

  export interface StorageProvider {
    uploadImage(file: Buffer, options: { folder: "products" | "banners" | "payment-proofs"; mimeType: string; filename?: string }): Promise<UploadResult>;
    deleteImage?(publicId: string): Promise<void>;
  }
  ```
- Implement `CloudinaryStorageAdapter` (or `CloudflareR2StorageAdapter`) selected via factory in `src/lib/storage/index.ts`.
- **Server-Side Upload Validation (`/api/upload/route.ts`):**
  - Allowed MIME types ONLY: `image/jpeg`, `image/png`, `image/webp`.
  - Maximum file size: `<= 5MB` (`5 * 1024 * 1024` bytes), checked via constant from `src/lib/constants.ts`.
  - Validate actual file header bytes (magic bytes for JPEG/PNG/WebP) in addition to `file.type`.
  - **Upload Authorization:**
    - `products` and `banners` folders -> require `requireAdmin()`.
    - `payment-proofs` folder -> validate valid `orderNumber` (guest allowed only for active `PENDING_PAYMENT` / `WAITING_VERIFICATION` order).

## 3. Cron & Public Endpoint Protection
- **`GET /api/cron/expire-orders`:**
  - Verify `Authorization: Bearer <token>` against `process.env.CRON_SECRET` using `crypto.timingSafeEqual` (compare equal-length SHA-256 digests so length leaks are avoided).
  - Return `401 Unauthorized` if missing or invalid; never expose stack traces.
- **Public Track Order (`/lacak`):**
  - Always require **both** `orderNumber` AND `customerPhone` (normalized: strip spaces/dashes, unify `+62`/`62`/`0` prefix via pure domain helper in `src/lib/domain/phone.ts`).
  - Return identical generic Indonesian not-found message when either field mismatches to prevent order enumeration.
