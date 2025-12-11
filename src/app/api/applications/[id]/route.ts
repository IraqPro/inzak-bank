import { NextRequest, NextResponse } from "next/server";
import {
  getApplication,
  updateApplication,
  hasReviewerAccess,
  sanitizeReviewerNotes,
} from "@/lib/store";
import puppeteer from "puppeteer";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/applications/[id]
 * Retrieve application details by UUID
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;

  const application = await getApplication(id);

  if (!application) {
    return NextResponse.json({ error: "الطلب غير موجود" }, { status: 404 });
  }

  return NextResponse.json({
    success: true,
    application,
    // Include privilege status
    hasReviewerAccess: hasReviewerAccess(application),
  });
}

/**
 * PATCH /api/applications/[id]
 * Update application (used for adding reviewer notes)
 *
 * STAGE 3: XSS Injection Point
 * The reviewerNotes field uses flawed sanitization
 */
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;

  try {
    const body = await request.json();
    const application = await getApplication(id);

    if (!application) {
      return NextResponse.json({ error: "الطلب غير موجود" }, { status: 404 });
    }

    // Check if user has reviewer access (from mass assignment)
    if (!hasReviewerAccess(application)) {
      return NextResponse.json(
        { error: "غير مصرح لك بتحديث هذا الطلب" },
        { status: 403 }
      );
    }

    // Handle reviewer notes update
    if (body.reviewerNotes !== undefined) {
      // VULNERABILITY: Flawed sanitization (STAGE 3)
      // Uses incomplete regex that misses onerror, onload, etc.
      const sanitizedNotes = sanitizeReviewerNotes(body.reviewerNotes);

      const updated = await updateApplication(id, {
        reviewerNotes: sanitizedNotes,
      });

      const browser = await puppeteer.launch({
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
      });

      const page = await browser.newPage();

      // --- Set cookies BEFORE navigation ---
      await browser.setCookie({
        name: "flag",
        value: "NCSE{1NZ4K_B4NK_XSS_M4ST3R_2025_SX231}",
        domain: "localhost:3001", // MUST match the target domain
      });

      // --- Navigate to the page ---
      await page.goto("http://localhost:3001/application/" + id, {
        waitUntil: "networkidle2",
      });

      const html = await page.content();

      console.log("Rendered HTML:", html);
      await browser.close();

      return NextResponse.json({
        success: true,
        message: "تم حفظ الملاحظات بنجاح",
        application: updated,
      });
    }

    return NextResponse.json(
      { error: "لا توجد بيانات للتحديث" },
      { status: 400 }
    );
  } catch (error) {
    console.error("Application update error:", error);
    return NextResponse.json(
      { error: "حدث خطأ في تحديث الطلب" },
      { status: 500 }
    );
  }
}
