/**
 * SQLite Database Store for Loan Applications
 *
 * WARNING: This is intentionally vulnerable for CTF purposes!
 *
 * STAGE 1 HINT: Check the source maps for hidden properties...
 * The LoanApplication interface has more fields than the UI shows.
 *
 * INTERNAL DEV NOTES (remove before production):
 * - internalReviewerStatus: grants access to reviewer features
 * - adminOverride: bypasses approval workflow
 * - debugMode: enables verbose logging
 */

import { v4 as uuidv4 } from "uuid";
import Database from "better-sqlite3";
import path from "path";

export interface LoanApplication {
  id: string; // UUID format
  // Public fields (shown in UI)
  applicantName: string;
  nationalId: string;
  loanAmount: number;
  loanPurpose: string;
  monthlyIncome: number;
  employmentStatus: string;
  phoneNumber: string;
  email: string;

  // Hidden fields - discovered via source map analysis
  // VULNERABILITY: Mass Assignment allows setting these
  internalReviewerStatus?: boolean; // STAGE 2: Grants privileged access
  adminOverride?: boolean; // Red herring
  debugMode?: boolean; // Red herring

  // System fields
  status: "pending" | "under_review" | "approved" | "rejected";
  createdAt: string;
  reviewerNotes?: string; // STAGE 3: XSS injection point
}

// Database singleton
let db: Database.Database | null = null;

/**
 * Get or create the SQLite database
 */
function getDatabase(): Database.Database {
  if (db) return db;

  // Store database in project root
  const dbPath = path.join(process.cwd(), "inzak-bank.db");
  db = new Database(dbPath);

  // Create applications table
  db.exec(`
    CREATE TABLE IF NOT EXISTS applications (
      id TEXT PRIMARY KEY,
      applicantName TEXT NOT NULL,
      nationalId TEXT NOT NULL,
      loanAmount REAL NOT NULL,
      loanPurpose TEXT NOT NULL,
      monthlyIncome REAL NOT NULL,
      employmentStatus TEXT NOT NULL,
      phoneNumber TEXT NOT NULL,
      email TEXT NOT NULL,
      internalReviewerStatus INTEGER DEFAULT 0,
      adminOverride INTEGER DEFAULT 0,
      debugMode INTEGER DEFAULT 0,
      status TEXT DEFAULT 'pending',
      createdAt TEXT NOT NULL,
      reviewerNotes TEXT
    )
  `);

  // Check if we need to seed sample data
  const count = db
    .prepare("SELECT COUNT(*) as count FROM applications")
    .get() as { count: number };

  if (count.count === 0) {
    // Seed with sample data
    const sampleApps = [
      {
        id: uuidv4(),
        applicantName: "أحمد محمد السالم",
        nationalId: "1234567890",
        loanAmount: 50000,
        loanPurpose: "تمويل مشروع تجاري",
        monthlyIncome: 8000,
        employmentStatus: "موظف حكومي",
        phoneNumber: "+966501234567",
        email: "ahmed@example.com",
        status: "under_review",
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      },
      {
        id: uuidv4(),
        applicantName: "فاطمة عبدالله القحطاني",
        nationalId: "0987654321",
        loanAmount: 25000,
        loanPurpose: "شراء سيارة",
        monthlyIncome: 6500,
        employmentStatus: "موظف قطاع خاص",
        phoneNumber: "+966559876543",
        email: "fatima@example.com",
        status: "approved",
        createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
      },
    ];

    const insertStmt = db.prepare(`
      INSERT INTO applications (
        id, applicantName, nationalId, loanAmount, loanPurpose,
        monthlyIncome, employmentStatus, phoneNumber, email,
        status, createdAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const app of sampleApps) {
      insertStmt.run(
        app.id,
        app.applicantName,
        app.nationalId,
        app.loanAmount,
        app.loanPurpose,
        app.monthlyIncome,
        app.employmentStatus,
        app.phoneNumber,
        app.email,
        app.status,
        app.createdAt
      );
    }
  }

  return db;
}

// Database row type
interface ApplicationRow {
  id: string;
  applicantName: string;
  nationalId: string;
  loanAmount: number;
  loanPurpose: string;
  monthlyIncome: number;
  employmentStatus: string;
  phoneNumber: string;
  email: string;
  internalReviewerStatus: number;
  adminOverride: number;
  debugMode: number;
  status: string;
  createdAt: string;
  reviewerNotes: string | null;
}

/**
 * Convert database row to LoanApplication object
 */
function rowToApplication(row: ApplicationRow): LoanApplication {
  return {
    id: row.id,
    applicantName: row.applicantName,
    nationalId: row.nationalId,
    loanAmount: row.loanAmount,
    loanPurpose: row.loanPurpose,
    monthlyIncome: row.monthlyIncome,
    employmentStatus: row.employmentStatus,
    phoneNumber: row.phoneNumber,
    email: row.email,
    internalReviewerStatus: Boolean(row.internalReviewerStatus),
    adminOverride: Boolean(row.adminOverride),
    debugMode: Boolean(row.debugMode),
    status: row.status as LoanApplication["status"],
    createdAt: row.createdAt,
    reviewerNotes: row.reviewerNotes || undefined,
  };
}

/**
 * Create a new loan application
 *
 * VULNERABILITY: Mass Assignment - accepts all properties from body
 * An attacker can inject hidden properties like internalReviewerStatus
 */
export async function createApplication(
  data: Partial<LoanApplication>
): Promise<LoanApplication> {
  const database = getDatabase();
  const id = uuidv4();
  const createdAt = new Date().toISOString();

  // VULNERABLE: Accepting all input data allows mass assignment
  // Should validate and pick only allowed fields!
  const application: LoanApplication = {
    id,
    applicantName: data.applicantName || "",
    nationalId: data.nationalId || "",
    loanAmount: data.loanAmount || 0,
    loanPurpose: data.loanPurpose || "",
    monthlyIncome: data.monthlyIncome || 0,
    employmentStatus: data.employmentStatus || "",
    phoneNumber: data.phoneNumber || "",
    email: data.email || "",
    // VULNERABILITY: These hidden fields can be set via mass assignment!
    internalReviewerStatus: data.internalReviewerStatus || false,
    adminOverride: data.adminOverride || false,
    debugMode: data.debugMode || false,
    status: "pending",
    createdAt,
    reviewerNotes: data.reviewerNotes,
  };

  database
    .prepare(
      `
    INSERT INTO applications (
      id, applicantName, nationalId, loanAmount, loanPurpose,
      monthlyIncome, employmentStatus, phoneNumber, email,
      internalReviewerStatus, adminOverride, debugMode,
      status, createdAt, reviewerNotes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `
    )
    .run(
      application.id,
      application.applicantName,
      application.nationalId,
      application.loanAmount,
      application.loanPurpose,
      application.monthlyIncome,
      application.employmentStatus,
      application.phoneNumber,
      application.email,
      application.internalReviewerStatus ? 1 : 0,
      application.adminOverride ? 1 : 0,
      application.debugMode ? 1 : 0,
      application.status,
      application.createdAt,
      application.reviewerNotes || null
    );

  return application;
}

/**
 * Get application by ID (UUID)
 */
export async function getApplication(
  id: string
): Promise<LoanApplication | undefined> {
  const database = getDatabase();

  const row = database
    .prepare(
      `
    SELECT id, applicantName, nationalId, loanAmount, loanPurpose,
           monthlyIncome, employmentStatus, phoneNumber, email,
           internalReviewerStatus, adminOverride, debugMode,
           status, createdAt, reviewerNotes
    FROM applications WHERE id = ?
  `
    )
    .get(id) as ApplicationRow | undefined;

  if (!row) return undefined;
  return rowToApplication(row);
}

/**
 * Get all applications (for admin view)
 */
export async function getAllApplications(): Promise<LoanApplication[]> {
  const database = getDatabase();

  const rows = database
    .prepare(
      `
    SELECT id, applicantName, nationalId, loanAmount, loanPurpose,
           monthlyIncome, employmentStatus, phoneNumber, email,
           internalReviewerStatus, adminOverride, debugMode,
           status, createdAt, reviewerNotes
    FROM applications ORDER BY createdAt DESC
  `
    )
    .all() as ApplicationRow[];

  return rows.map((row) => rowToApplication(row));
}

/**
 * Update application
 * Used for adding reviewer notes (XSS vulnerability point)
 */
export async function updateApplication(
  id: string,
  updates: Partial<LoanApplication>
): Promise<LoanApplication | null> {
  const database = getDatabase();

  // Build dynamic UPDATE query
  const setClauses: string[] = [];
  const values: (string | number | null)[] = [];

  if (updates.reviewerNotes !== undefined) {
    setClauses.push("reviewerNotes = ?");
    values.push(updates.reviewerNotes);
  }

  if (updates.status !== undefined) {
    setClauses.push("status = ?");
    values.push(updates.status);
  }

  if (updates.internalReviewerStatus !== undefined) {
    setClauses.push("internalReviewerStatus = ?");
    values.push(updates.internalReviewerStatus ? 1 : 0);
  }

  if (setClauses.length === 0) return null;

  values.push(id);

  database
    .prepare(`UPDATE applications SET ${setClauses.join(", ")} WHERE id = ?`)
    .run(...values);

  const updated = await getApplication(id);
  return updated ?? null;
}

/**
 * Check if application has internal reviewer privileges
 */
export function hasReviewerAccess(app: LoanApplication): boolean {
  return app.internalReviewerStatus === true;
}

/**
 * Flawed sanitization function for reviewer notes
 *
 * VULNERABILITY: Incomplete XSS protection
 * - Blocks <script> tags (case-insensitive)
 * - Blocks javascript: URLs
 * - MISSES: SVG onload, img onerror, other event handlers
 */
export function sanitizeReviewerNotes(input: string): string {
  if (!input) return "";

  let sanitized = input;

  // Block obvious script tags (case insensitive)
  sanitized = sanitized.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "");
  sanitized = sanitized.replace(/<script[^>]*>/gi, "");

  // Block javascript: protocol
  sanitized = sanitized.replace(/javascript:/gi, "");

  // Block onclick (but miss other handlers!)
  sanitized = sanitized.replace(/onclick/gi, "");

  // Block onmouseover (but miss onerror, onload, etc!)
  sanitized = sanitized.replace(/onmouseover/gi, "");

  // This is intentionally incomplete for CTF
  // Missing: onerror, onload, onfocus, onblur, etc.

  return sanitized;
}

// Export for type checking in routes
export type { LoanApplication as LoanApplicationType };
