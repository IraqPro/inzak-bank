# 🏦 نظام إنزاك لإدارة القروض البنكية
## Inzak Bank Loan Management System - CTF Challenge

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38B2AC?style=for-the-badge&logo=tailwind-css)
![SQLite](https://img.shields.io/badge/SQLite-sql.js-003B57?style=for-the-badge&logo=sqlite)
![Difficulty](https://img.shields.io/badge/Difficulty-Hard-red?style=for-the-badge)

</div>

---

## 🎯 Challenge Description

You've discovered an internal bank loan management system. The system is fully localized in Arabic (RTL) and appears to be a modern web application. 

Your mission: **Steal the Bank Auditor's session token (the FLAG).**

### Challenge Stats
- **Difficulty:** Hard (3/3)
- **Category:** Web Security
- **Points:** 500
- **Stages:** 3

### Skills Required
- Source code analysis
- API testing
- XSS payload crafting
- Understanding of sanitization bypasses

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd inzak-bank

# Install dependencies
npm install

# Run in development mode
npm run dev

# OR build and run in production mode (with source maps!)
npm run build
npm start
```

### Access Points

| URL | Description |
|-----|-------------|
| `/` | Homepage |
| `/apply` | Loan Application Form |
| `/status` | Check Application Status |
| `/application/[id]` | Application Details |
| `/bank-ops/auditor-view/[id]` | Auditor Review Page (Flag location!) |
| `/ctf` | Challenge Hints Page |
| `/api/bot/visit` | Bot Simulation API |

---

## 🎮 How to Play

1. **Start as a regular user** on the loan application portal
2. **Investigate** the application for information leakage
3. **Escalate** your privileges through API vulnerabilities  
4. **Inject** a payload to steal the auditor's secret token
5. **Capture the flag!**

### Hints

The challenge page (`/ctf`) provides progressive hints if you get stuck.

---

## 📡 Bot Simulation API

Since this is a stateless deployment, a real headless browser isn't available. Instead, use the bot simulation API:

```bash
POST /api/bot/visit
Content-Type: application/json

{
  "applicationId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",  // UUID format
  "webhookUrl": "https://webhook.site/your-uuid"  // Optional
}
```

**Response when XSS succeeds:**
```json
{
  "success": true,
  "xssDetected": true,
  "secretExfiltrated": true,
  "flag": "FLAG{...}"
}
```

---

## 🏗️ Architecture

```
src/
├── app/
│   ├── api/
│   │   ├── applications/
│   │   │   ├── submit/route.ts    # Stage 2: Mass Assignment
│   │   │   └── [id]/route.ts      # Stage 3: XSS Storage (UUID)
│   │   └── bot/
│   │       └── visit/route.ts     # Bot Simulation
│   ├── apply/page.tsx             # Loan Application Form
│   ├── application/[id]/page.tsx  # Privileged Reviewer View
│   ├── bank-ops/
│   │   └── auditor-view/[id]/page.tsx  # Flag Location!
│   ├── ctf/page.tsx               # Hints Page
│   └── status/page.tsx            # Status Lookup
├── lib/
│   └── store.ts                   # SQLite DB + UUID + Flawed Sanitizer
├── types/
│   └── sql.js.d.ts                # SQLite type definitions
└── globals.css                    # RTL + Arabic Styling
```

### Database Schema

```sql
CREATE TABLE applications (
  id TEXT PRIMARY KEY,              -- UUID
  applicantName TEXT NOT NULL,
  nationalId TEXT NOT NULL,
  loanAmount REAL NOT NULL,
  loanPurpose TEXT NOT NULL,
  monthlyIncome REAL NOT NULL,
  employmentStatus TEXT NOT NULL,
  phoneNumber TEXT NOT NULL,
  email TEXT NOT NULL,
  internalReviewerStatus INTEGER DEFAULT 0,  -- Hidden!
  adminOverride INTEGER DEFAULT 0,           -- Red herring
  debugMode INTEGER DEFAULT 0,               -- Red herring
  status TEXT DEFAULT 'pending',
  createdAt TEXT NOT NULL,
  reviewerNotes TEXT                         -- XSS injection point
);
```

---

## 🔐 Vulnerabilities (SPOILER ALERT!)

<details>
<summary>Click to reveal vulnerability details</summary>

### Stage 1: Information Disclosure
- **Type:** Source Map Exposure
- **Location:** `next.config.ts` → `productionBrowserSourceMaps: true`
- **Impact:** Reveals hidden API parameters and sanitization logic

### Stage 2: Privilege Escalation  
- **Type:** Mass Assignment
- **Location:** `/api/applications/submit` → spreads entire body
- **Impact:** Inject `internalReviewerStatus: true` for reviewer access

### Stage 3: Stored XSS
- **Type:** Sanitization Bypass
- **Location:** `lib/store.ts` → `sanitizeReviewerNotes()`
- **Bypass:** Uses regex that misses `onerror`, `onload`, `onfocus`

</details>

---

## 📝 Solution

See [WRITEUP.md](./WRITEUP.md) for the complete solution walkthrough.

---

## 🛡️ For Defenders

This challenge demonstrates three common vulnerability patterns:

1. **Never expose source maps in production** - They reveal your entire codebase
2. **Always validate and whitelist input fields** - Don't trust any user input
3. **Use battle-tested sanitization libraries** - Don't roll your own regex

### Recommended Fixes
- Use `DOMPurify` or similar for HTML sanitization
- Use `lodash.pick()` or explicit property assignment for API inputs
- Set `productionBrowserSourceMaps: false` (default)

---

## 📜 License

This CTF challenge is for **educational purposes only**.

---

## 🙏 Credits

- Design: Arabic RTL banking aesthetics
- Fonts: Tajawal (body) + Amiri (display)
- UI Components: Inspired by Shadcn UI

---

<div align="center">

**🚩 Good luck, and happy hacking! 🚩**

</div>
