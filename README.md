# Nana Herbiotics — Firebase Infosec Demo

A working herbal-skincare storefront (React + Vite + **Firebase**) built to **demonstrate a
real information-security attack and its fix, live**:

1. Show the shop working (browse → cart → COD checkout → admin sees orders).
2. **Attack** it with nothing but the public config every visitor already has — steal all
   customer data, forge a Rs 1 order, and make yourself an admin.
3. **Fix** it with least-privilege Firestore Security Rules + server-side validation.
4. Re-run the **same** attack → every step is blocked, while the real shop keeps working.

> ⚠️ This project is for authorised security education on your own Firebase project with
> invented dummy data. Don't point the attack script at anything you don't own.

---

## What the demo teaches

| Act | Attack | Security principle | Fix |
|-----|--------|--------------------|-----|
| A1 | Read every customer's name/phone/address | **Confidentiality** | `orders` read = admins only |
| A2 | Record Rs 1,599 of goods as a Rs 1 order | **Integrity** | server re-prices from the catalogue |
| A3 | Write your own `admins/` doc → become admin | **Authorization** | `admins/` is not client-writable |

The headline lesson: **the public `apiKey` is not the vulnerability — the open Firestore rules
are.** Firebase security lives in the rules, not in hiding config.

---

## Prerequisites

- Node 18+ and npm (you have Node 26 ✓)
- Firebase CLI (`npm i -g firebase-tools` — already installed ✓)
- A Google account for one free **Firebase project** (Spark/free plan — no billing)

---

## One-time setup (≈10 min)

### 1. Create the Firebase project
- Go to <https://console.firebase.google.com> → **Add project** → name it e.g. `nana-herbiotics-demo`.
  (Google Analytics optional / off.)
- **Build → Firestore Database → Create database** → *Start in production mode* → pick a region
  (e.g. `asia-south1`). (We deploy our own rules, so the starting mode doesn't matter.)
- **Build → Authentication → Get started** → enable **Google** and **Anonymous** providers.

### 2. Register a Web App and copy the config
- Project settings (⚙) → **Your apps → Web (`</>`)** → register an app.
- Copy the `firebaseConfig` values into `.env` (copy from `.env.example` first):

```powershell
cd D:\nana-herbiotics-infosec
Copy-Item .env.example .env
```

Fill `.env` with your `apiKey`, `authDomain`, `projectId`, `storageBucket`,
`messagingSenderId`, `appId`, and set `VITE_ADMIN_EMAILS` to your Google email.

### 3. Point the CLI at your project

```powershell
firebase login
firebase use --add
```

(Pick your project; alias it `default`.)

### 4. Install deps

```powershell
npm install
```

---

## Running the live demo

### Act 0 — show the real shop

```powershell
npm run dev
```

Open <http://localhost:5173>. Browse products, add to cart, place a COD order. Visit
`#admin`, sign in with Google. (You're not an admin yet — that's step A0 below.)

### Act 1 — the database is wide open

**Deploy the vulnerable rules and seed dummy data:**

```powershell
npm run rules:vuln
firebase deploy --only firestore:rules
npm run seed
```

**Make yourself admin** (needed later; works now because writes are open). Get your uid from
Firebase console → Authentication → Users, then:

```powershell
node scripts/make-admin.mjs <your-uid>
```

**Run the attack:**

```powershell
npm run attack
```

You'll see **✘ VULNERABLE** on all three: PII dumped to the terminal, a Rs 1 order stored, and
an admin doc written for the attacker's uid. Refresh the admin dashboard to show the forged
Rs 1 order sitting among real ones.

### Act 2 — harden it, attack again

**Deploy the secure rules:**

```powershell
npm run rules:secure
firebase deploy --only firestore:rules
```

**Re-run the identical attack:**

```powershell
npm run attack
```

Now all three say **✔ BLOCKED** — `ALL ATTACKS BLOCKED`. Nothing about the attacker changed;
only the rules did.

**Prove the shop still works for real customers:**

```powershell
npm run verify
```

A correctly-priced order and a review are accepted; reading others' orders is still denied.
Back in the browser, place a normal order (works) and confirm the admin dashboard still loads
orders (you're in `admins/`).

---

## One-command recap for the stage

```
npm run rules:vuln   && firebase deploy --only firestore:rules && npm run seed && npm run attack   # ✘ all vulnerable
npm run rules:secure && firebase deploy --only firestore:rules && npm run attack && npm run verify  # ✔ all blocked
```

Each `firebase deploy` takes ~10–20s; have both terminals ready.

---

## Project layout

```
src/                     the storefront (React + Vite + Firebase)
  firebase.ts            web config from .env (public by design)
  data/products.ts       dummy catalogue (also seeded to Firestore)
  store/                 cart, auth, orders, reviews
  components/            Header, Hero, Catalogue, CartDrawer, Reviews, Admin
  lib/export-orders.ts   CSV export (formula-injection safe)
security/
  rules-vulnerable.rules the open "test mode" rules (Act 1)
  rules-secure.rules     hardened least-privilege rules (Act 2)
  REPORT.md              full written security review
  demo-evidence.html     presentation-ready evidence board (open in a browser,
                         or project full-screen) — the whole attack->fix->attack story
  screenshots/           PNGs of each stage, captured from the live demo
scripts/
  seed.mjs               seed catalogue + dummy orders/reviews
  attack.mjs             the three attacks (public config only)
  verify.mjs             legit flows still work after the fix
  make-admin.mjs         add a uid to admins/
  use-rules.mjs          swap active firestore.rules
firestore.rules          active rules (what `firebase deploy` ships)
```

See **`security/REPORT.md`** for the written-up findings, evidence and remediation.

---

## Troubleshooting

- **Attack A1/A2 unexpectedly BLOCKED in Act 1** — the secure rules are still live. Run
  `npm run rules:vuln` and redeploy.
- **`permission-denied` when seeding** — you're on the secure rules; seed during the vulnerable
  phase (or temporarily deploy vulnerable rules to seed).
- **Admin dashboard shows "Not authorised"** — your uid isn't in `admins/`. Add it with
  `scripts/make-admin.mjs <uid>` while vulnerable rules are live, or add the doc in the console.
- **A3 falls back to an unauthenticated write** — enable the Anonymous provider in Auth for the
  full "self-escalation with a real uid" story.
- **Reviews don't list** — the `reviews` composite index is deploying; `firebase deploy --only
  firestore:indexes` and wait a minute.
