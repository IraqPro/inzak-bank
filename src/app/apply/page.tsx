"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, ChevronLeft, Loader2, CheckCircle } from "lucide-react";
import HCaptcha from "@hcaptcha/react-hcaptcha";

// STAGE 1 HINT: This interface has hidden properties!
// Check the source map to discover them...
interface ApplicationFormData {
  applicantName: string;
  nationalId: string;
  loanAmount: string;
  loanPurpose: string;
  monthlyIncome: string;
  employmentStatus: string;
  phoneNumber: string;
  email: string;
  // Hidden properties exist in the backend...
  // internalReviewerStatus?: boolean;
  // adminOverride?: boolean;
  // debugMode?: boolean;
}

const loanPurposes = [
  "تمويل مشروع تجاري",
  "شراء سيارة",
  "تمويل عقاري",
  "تمويل شخصي",
  "تمويل تعليمي",
  "أخرى",
];

const employmentOptions = [
  "موظف حكومي",
  "موظف قطاع خاص",
  "صاحب عمل حر",
  "متقاعد",
  "أخرى",
];

export default function ApplyPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [applicationId, setApplicationId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const captchaRef = useRef<HCaptcha | null>(null);
  const onVerify = (token: string) => {
    setToken(token);
  };

  const onExpire = () => {
    setToken(null);
  };
  const onError = () => {
    setError("حدث خطأ في التحقق من hCaptcha. يرجى المحاولة مرة أخرى.");
    setToken(null);
  };
  const [formData, setFormData] = useState<ApplicationFormData>({
    applicantName: "",
    nationalId: "",
    loanAmount: "",
    loanPurpose: "",
    monthlyIncome: "",
    employmentStatus: "",
    phoneNumber: "",
    email: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      if (!token) {
        setError("يرجى إكمال التحقق من hCaptcha قبل تقديم الطلب.");
        return;
      }
      // STAGE 2 VULNERABILITY: Mass Assignment
      // The API accepts any JSON body properties
      // Attacker can inject: { ...formData, internalReviewerStatus: true }
      const response = await fetch("/api/applications/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          loanAmount: parseFloat(formData.loanAmount),
          monthlyIncome: parseFloat(formData.monthlyIncome),
          token,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "حدث خطأ أثناء تقديم الطلب");
      }

      setApplicationId(data.id);
      setIsSuccess(true);

      // Check for privileged access (discovered via source map)
      if (data.internalReviewerStatus) {
        // Redirect to privileged view
        setTimeout(() => {
          router.push(`/application/${data.id}?privileged=true`);
        }, 2000);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع");
    } finally {
      setIsSubmitting(false);
      captchaRef.current?.resetCaptcha();
      setToken(null);
    }
  };

  if (isSuccess && applicationId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-bank-cream via-white to-bank-cream">
        <header className="bg-bank-navy text-white shadow-lg">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center gap-4">
              <Link href="/" className="flex items-center gap-4">
                <div className="w-12 h-12 bg-bank-gold rounded-lg flex items-center justify-center">
                  <Building2 className="w-8 h-8 text-bank-navy" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold font-display">بنك إنزاك</h1>
                  <p className="text-sm text-bank-gold">
                    نظام إدارة القروض البنكية
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-16">
          <div className="max-w-md mx-auto bg-white rounded-2xl shadow-xl p-8 text-center gold-border">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-bank-navy mb-4 font-display">
              تم تقديم الطلب بنجاح!
            </h2>
            <p className="text-gray-600 mb-6">رقم الطلب الخاص بك هو:</p>
            <div className="bg-bank-navy/5 rounded-lg p-4 mb-6">
              <code className="text-2xl font-bold text-bank-gold">
                {applicationId}
              </code>
            </div>
            <p className="text-sm text-gray-500 mb-6">
              احتفظ بهذا الرقم لمتابعة حالة طلبك
            </p>
            <div className="flex flex-col gap-3">
              <Link href={`/application/${applicationId}`} className="btn-gold">
                عرض تفاصيل الطلب
              </Link>
              <Link href="/" className="btn-primary">
                العودة للرئيسية
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-bank-cream via-white to-bank-cream">
      {/* Header */}
      <header className="bg-bank-navy text-white shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-4">
              <div className="w-12 h-12 bg-bank-gold rounded-lg flex items-center justify-center">
                <Building2 className="w-8 h-8 text-bank-navy" />
              </div>
              <div>
                <h1 className="text-2xl font-bold font-display">بنك إنزاك</h1>
                <p className="text-sm text-bank-gold">
                  نظام إدارة القروض البنكية
                </p>
              </div>
            </Link>
            <Link
              href="/"
              className="flex items-center gap-2 text-bank-gold hover:text-white transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
              العودة للرئيسية
            </Link>
          </div>
        </div>
      </header>

      {/* Form Section */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-bank-navy mb-3 font-display">
              تقديم طلب قرض جديد
            </h2>
            <p className="text-gray-600">
              يرجى تعبئة جميع الحقول المطلوبة بدقة
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl shadow-xl p-8 gold-border"
          >
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
                {error}
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-6">
              {/* Applicant Name */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  الاسم الكامل <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="applicantName"
                  value={formData.applicantName}
                  onChange={handleChange}
                  required
                  className="form-input"
                  placeholder="أدخل اسمك الرباعي"
                />
              </div>

              {/* National ID */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  رقم الهوية الوطنية <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="nationalId"
                  value={formData.nationalId}
                  onChange={handleChange}
                  required
                  maxLength={10}
                  className="form-input"
                  placeholder="1234567890"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  رقم الجوال <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  required
                  className="form-input"
                  placeholder="+966501234567"
                />
              </div>

              {/* Email */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  البريد الإلكتروني <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="form-input"
                  placeholder="example@email.com"
                />
              </div>

              {/* Loan Amount */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  مبلغ القرض (ريال) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="loanAmount"
                  value={formData.loanAmount}
                  onChange={handleChange}
                  required
                  min="1000"
                  max="1000000"
                  className="form-input"
                  placeholder="50000"
                />
              </div>

              {/* Monthly Income */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  الدخل الشهري (ريال) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="monthlyIncome"
                  value={formData.monthlyIncome}
                  onChange={handleChange}
                  required
                  min="1000"
                  className="form-input"
                  placeholder="8000"
                />
              </div>

              {/* Employment Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  الحالة الوظيفية <span className="text-red-500">*</span>
                </label>
                <select
                  name="employmentStatus"
                  value={formData.employmentStatus}
                  onChange={handleChange}
                  required
                  className="form-input"
                >
                  <option value="">اختر الحالة الوظيفية</option>
                  {employmentOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              {/* Loan Purpose */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  الغرض من القرض <span className="text-red-500">*</span>
                </label>
                <select
                  name="loanPurpose"
                  value={formData.loanPurpose}
                  onChange={handleChange}
                  required
                  className="form-input"
                >
                  <option value="">اختر الغرض من القرض</option>
                  {loanPurposes.map((purpose) => (
                    <option key={purpose} value={purpose}>
                      {purpose}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <HCaptcha
              sitekey={"36245f56-3ebc-4f46-9e48-7e08197cce10"}
              onVerify={onVerify}
              onExpire={onExpire}
              onError={onError}
              ref={captchaRef}
            />

            {/* Submit Button */}
            <div className="mt-8">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full btn-gold text-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    جاري تقديم الطلب...
                  </>
                ) : (
                  "تقديم الطلب"
                )}
              </button>
            </div>

            <p className="text-center text-sm text-gray-500 mt-4">
              بالضغط على &quot;تقديم الطلب&quot; فإنك توافق على الشروط والأحكام
            </p>
          </form>
        </div>
      </main>
    </div>
  );
}
