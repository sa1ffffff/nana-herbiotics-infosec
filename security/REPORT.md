# Security Review — Nana Herbiotics Storefront (Firebase)

**Target:** `nana-herbiotics-infosec` — a React + Vite single-page storefront backed by
**Firebase** (Cloud Firestore + Firebase Auth), Cash-on-Delivery e-commerce with a public
catalogue, customer reviews, a checkout that records orders, and a Google-authenticated admin
dashboard.

**Review type:** grey-box (source + live testing) · **Date:** December 2026

> All testing was performed against a disposable Firebase project seeded with **invented dummy
> data** — no real customers exist. The attacker used **only the public Firebase web config**
> that ships in the site's JavaScript bundle. That is the capability of any anonymous visitor:
> no password, no service-account key, no admin SDK.

---

## 1. Executive summary

Firebase pushes almost all of an app's security into one place: **Firestore Security Rules**.
A brand-new project is created in *test mode* (`allow read, write: if true`), and the single
most common real-world failure is shipping to production with that rule still in place. The
public `apiKey` in the bundle is **not** a secret and **not** the weakness — it is designed to
be public. The rules are what stand between a visitor and the database.

This review demonstrates the vulnerable state, then the hardened state, with the **same**
attack script run against both.

| ID | Title | Principle | Severity | Status |
|----|-------|-----------|----------|--------|
| **A1** | Customer PII exfiltration (whole `orders` collection readable) | Confidentiality | **Critical** | **Fixed** |
| **A2** | Order forgery / price tampering (client-controlled totals) | Integrity | **High** | **Fixed** |
| **A3** | Privilege escalation (client writes its own admin role) | Authorization | **High** | **Fixed** |

**Root cause for all three:** open Firestore rules (`if true`). **Fix for all three:** least-
privilege rules with server-side validation, in `security/rules-secure.rules`.

---

## 2. Scope & methodology

- **Source review** of `src/` (stores, firebase init) and the Firestore rules.
- **Trust-boundary analysis**: anonymous visitor → Firestore, and Firestore → admin's machine.
- **Live exploitation** with `scripts/attack.mjs`, using only the public web config.
- **Fix + regression**: deploy `rules-secure.rules`, re-run the identical attack, and run
  `scripts/verify.mjs` to confirm legitimate customers are unaffected.

---

## 3. Findings

### A1 — Customer PII exfiltration · Critical · Fixed

**Root cause.** With `allow read: if true` on `orders`, any visitor can list the entire
collection. Orders contain full customer PII: name, phone, email, city and home address — the
exact data a COD store collects.

**Evidence (live, public config only).**

```
A1  getDocs(collection(db,'orders'))  ->  5 orders returned with full PII
    Ayesha Khan  03001234567  Islamabad — House 12, Street 5, F-8/3
    Bilal Ahmed  03217654321  Lahore — 45-B Model Town, Block C
    Fatima Noor  03339876543  Karachi — Flat 302, Clifton Block 2
```

**Impact.** A complete customer-database breach (names + phone numbers + home addresses):
privacy violation, regulatory exposure, and raw material for phishing or physical targeting.

**Fix (applied).** `orders` read is restricted to admins:
`allow read: if isAdmin();`. `isAdmin()` checks the server-managed `admins/` roster. An
anonymous visitor now gets `permission-denied`.

### A2 — Order forgery / price tampering · High · Fixed

**Root cause.** With `allow write: if true`, the browser could write any order document. The
client computed every monetary field; nothing re-checked them. An attacker could record real
goods at any price (including zero or negative) and flood the orders table.

**Evidence.**

```
A2  addDoc(orders, { items:[{id:'herbal-shampoo', price:1}], total:1 })  ->  HTTP 200 STORED
    Rs 1,599 of product recorded as a Rs 1 COD order.
```

**Impact.** Direct financial loss on COD fulfilment, corrupted revenue records, and order/flood
denial-of-service.

**Fix (applied).** Writing `orders` is gated by `isValidOrder()`, which:
- pins the exact set of fields and their types;
- re-prices **every line item against the `products` collection** with `get()` — a client
  price that differs from the catalogue is rejected;
- re-sums the subtotal server-side, re-derives delivery (`subtotal ≥ 3000 ? 0 : 250`) and
  requires `total == subtotal + delivery`;
- bounds quantities (1–20) and cart size (≤ 8 lines).

The `total:1` forgery now fails: the item price (`1`) does not match the catalogue (`1599`).

> **Honest scope / residual risk.** Firestore rules cannot loop over an arbitrary-length array,
> so the server re-sum is unrolled for up to 8 line items (the full catalogue). That is
> sufficient for this store. A shop with unbounded carts should move authoritative pricing into
> a **Cloud Function** (callable `placeOrder`) — the same pattern the Supabase version used with
> a `SECURITY DEFINER` RPC. The rules approach here needs no billing (Spark plan).

### A3 — Privilege escalation to admin · High · Fixed

**Root cause.** Admin status is a document in `admins/`. With `allow write: if true`, a visitor
could create `admins/<their-own-uid>` and instantly gain admin — reading all orders and editing
the catalogue.

**Evidence.**

```
A3  signInAnonymously() -> uid=abc123
    setDoc(admins/abc123, {...})  ->  STORED  -> this uid is now an admin
```

**Impact.** Full compromise of the authorization model: an outsider becomes an operator.

**Fix (applied).** `admins/` is `allow write: if false` — it can only be changed from the
Firebase console or a trusted server (Admin SDK). The roster that *grants* privilege can never
be written by the clients it governs. (Production-grade alternative: Firebase Auth **custom
claims** set by the Admin SDK and checked as `request.auth.token.admin == true`.)

---

## 4. Not vulnerable (verified)

- **Config "leak":** the `apiKey`/`projectId` in the bundle are public by design; exposing them
  is not a finding. Security is enforced by rules, which this review hardens.
- **XSS:** React escapes all rendered values; no `dangerouslySetInnerHTML`.
- **Spreadsheet formula injection in the CSV export (CWE-1236):** pre-empted — `safeCell()` in
  `src/lib/export-orders.ts` neutralises `= + - @` before export.
- **Secrets in git:** `.env` and any `serviceAccount*.json` are git-ignored.

---

## 5. Remediation summary

| ID | Fix | Where |
|----|-----|-------|
| A1 | `orders` read restricted to admins | `rules-secure.rules` |
| A2 | `isValidOrder()` — per-item catalogue price check + server re-sum + bounds | `rules-secure.rules` |
| A3 | `admins/` is `write: if false` (console/Admin-SDK only) | `rules-secure.rules` |

**Verification:** `npm run typecheck` passes; A1–A3 re-run after deploying the secure rules and
all return `permission-denied`; `npm run verify` confirms real customers can still order and
review. Reproduce with the runbook in `../README.md`.
