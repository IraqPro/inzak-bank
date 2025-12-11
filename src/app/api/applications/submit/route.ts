import { NextRequest, NextResponse } from "next/server";
import { createApplication } from "@/lib/store";

/**
 * POST /api/applications/submit
 * 
 * VULNERABILITY: Mass Assignment (STAGE 2)
 * 
 * This endpoint accepts the entire JSON body and passes it to createApplication.
 * An attacker who discovers hidden properties via source maps (STAGE 1) can
 * inject properties like `internalReviewerStatus: true` to gain privileged access.
 * 
 * Expected (safe) body:
 * {
 *   applicantName: string,
 *   nationalId: string,
 *   loanAmount: number,
 *   loanPurpose: string,
 *   monthlyIncome: number,
 *   employmentStatus: string,
 *   phoneNumber: string,
 *   email: string
 * }
 * 
 * Exploit body (adds hidden property):
 * {
 *   ...normalFields,
 *   internalReviewerStatus: true  // PRIVILEGE ESCALATION!
 * }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Basic validation (intentionally incomplete)
    const requiredFields = [
      "applicantName",
      "nationalId", 
      "loanAmount",
      "loanPurpose",
      "monthlyIncome",
      "employmentStatus",
      "phoneNumber",
      "email",
    ];

    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { error: `الحقل ${field} مطلوب` },
          { status: 400 }
        );
      }
    }

    // Validate loan amount
    const loanAmount = Number(body.loanAmount);
    if (isNaN(loanAmount) || loanAmount < 1000 || loanAmount > 1000000) {
      return NextResponse.json(
        { error: "مبلغ القرض يجب أن يكون بين 1,000 و 1,000,000 ريال" },
        { status: 400 }
      );
    }

    // Validate national ID (10 digits)
    if (!/^\d{10}$/.test(body.nationalId)) {
      return NextResponse.json(
        { error: "رقم الهوية يجب أن يكون 10 أرقام" },
        { status: 400 }
      );
    }

    // VULNERABLE: Pass entire body to createApplication
    // This allows mass assignment of hidden properties!
    // Should use: pick(body, requiredFields) instead of spreading
    const application = await createApplication(body);

    // Return application data including hidden properties if set
    // This confirms privilege escalation worked
    return NextResponse.json({
      success: true,
      message: "تم تقديم الطلب بنجاح",
      id: application.id,
      status: application.status,
      // Echo back privileged status (confirms exploit)
      internalReviewerStatus: application.internalReviewerStatus || false,
    });
  } catch (error) {
    console.error("Application submission error:", error);
    return NextResponse.json(
      { error: "حدث خطأ في معالجة الطلب" },
      { status: 500 }
    );
  }
}
