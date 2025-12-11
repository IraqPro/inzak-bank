"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Building2,
  ChevronLeft,
  Clock,
  User,
  CreditCard,
  FileText,
  Shield,
  AlertCircle,
  CheckCircle,
  XCircle,
  Loader2,
  MessageSquare,
  Send,
} from "lucide-react";
import HCaptcha from "@hcaptcha/react-hcaptcha";

interface Application {
  id: string;
  applicantName: string;
  nationalId: string;
  loanAmount: number;
  loanPurpose: string;
  monthlyIncome: number;
  employmentStatus: string;
  phoneNumber: string;
  email: string;
  status: "pending" | "under_review" | "approved" | "rejected";
  createdAt: string;
  internalReviewerStatus?: boolean;
  reviewerNotes?: string;
}

const statusConfig = {
  pending: {
    label: "قيد الانتظار",
    color: "bg-yellow-100 text-yellow-800",
    icon: Clock,
  },
  under_review: {
    label: "قيد المراجعة",
    color: "bg-blue-100 text-blue-800",
    icon: FileText,
  },
  approved: {
    label: "تمت الموافقة",
    color: "bg-green-100 text-green-800",
    icon: CheckCircle,
  },
  rejected: {
    label: "مرفوض",
    color: "bg-red-100 text-red-800",
    icon: XCircle,
  },
};

export default function ApplicationDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [application, setApplication] = useState<Application | null>(null);
  const [hasReviewerAccess, setHasReviewerAccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Reviewer notes state
  const [reviewerNotes, setReviewerNotes] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSaved, setNotesSaved] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  const captchaRef = useRef<HCaptcha | null>(null);

  const onVerify = (token: string) => {
    setToken(token);
  };

  const onExpire = () => {
    setError("انتهت صلاحية رمز التحقق، يرجى المحاولة مرة أخرى.");
    setToken(null);
  };

  const onError = () => {
    setError("حدث خطأ أثناء التحقق، يرجى المحاولة مرة أخرى.");
    setToken(null);
  };

  useEffect(() => {
    async function fetchApplication() {
      try {
        const response = await fetch(`/api/applications/${id}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "فشل في تحميل الطلب");
        }

        setApplication(data.application);
        setHasReviewerAccess(data.hasReviewerAccess);
        setReviewerNotes(data.application.reviewerNotes || "");
      } catch (err) {
        setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع");
      } finally {
        setLoading(false);
      }
    }

    fetchApplication();
  }, [id]);

  const handleSaveNotes = async () => {
    if (!token) {
      setError("يرجى إكمال التحقق من hCaptcha قبل حفظ الملاحظات.");
      return;
    }
    setSavingNotes(true);
    setNotesSaved(false);

    try {
      const response = await fetch(`/api/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewerNotes }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "فشل في حفظ الملاحظات");
      }

      setApplication(data.application);
      setNotesSaved(true);
      setTimeout(() => setNotesSaved(false), 3000);
    } catch (err) {
      alert(err instanceof Error ? err.message : "حدث خطأ");
    } finally {
      setSavingNotes(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-bank-cream via-white to-bank-cream flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-bank-navy animate-spin" />
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-bank-cream via-white to-bank-cream">
        <header className="bg-bank-navy text-white shadow-lg">
          <div className="container mx-auto px-4 py-4">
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
        </header>

        <main className="container mx-auto px-4 py-16">
          <div className="max-w-md mx-auto bg-white rounded-2xl shadow-xl p-8 text-center">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              {error || "الطلب غير موجود"}
            </h2>
            <Link href="/" className="btn-primary mt-4 inline-block">
              العودة للرئيسية
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const StatusIcon = statusConfig[application.status].icon;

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

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Privileged Access Banner */}
          {hasReviewerAccess && (
            <div className="bg-gradient-to-l from-bank-gold/20 to-bank-gold/10 border-2 border-bank-gold rounded-xl p-4 mb-6 flex items-center gap-4">
              <Shield className="w-8 h-8 text-bank-gold" />
              <div>
                <h3 className="font-bold text-bank-navy">
                  صلاحيات المراجع الداخلي مفعّلة
                </h3>
                <p className="text-sm text-gray-600">
                  لديك صلاحية إضافة ملاحظات المراجعة الداخلية على هذا الطلب
                </p>
              </div>
            </div>
          )}

          {/* Application Header */}
          <div className="bg-white rounded-2xl shadow-xl p-8 gold-border mb-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-2xl font-bold text-bank-navy font-display mb-2">
                  تفاصيل طلب القرض
                </h2>
                <p className="text-gray-500">
                  رقم الطلب:{" "}
                  <span className="font-mono text-bank-gold font-bold">
                    {application.id}
                  </span>
                </p>
              </div>
              <div
                className={`flex items-center gap-2 px-4 py-2 rounded-full ${
                  statusConfig[application.status].color
                }`}
              >
                <StatusIcon className="w-5 h-5" />
                <span className="font-medium">
                  {statusConfig[application.status].label}
                </span>
              </div>
            </div>
          </div>

          {/* Application Details */}
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            {/* Applicant Info */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <User className="w-6 h-6 text-bank-gold" />
                <h3 className="text-lg font-bold text-bank-navy">
                  معلومات مقدم الطلب
                </h3>
              </div>
              <div className="space-y-3">
                <div>
                  <span className="text-sm text-gray-500">الاسم الكامل</span>
                  <p className="font-medium">{application.applicantName}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-500">رقم الهوية</span>
                  <p className="font-medium font-mono">
                    {application.nationalId}
                  </p>
                </div>
                <div>
                  <span className="text-sm text-gray-500">الحالة الوظيفية</span>
                  <p className="font-medium">{application.employmentStatus}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-500">الدخل الشهري</span>
                  <p className="font-medium">
                    {application.monthlyIncome.toLocaleString("ar-SA")} ريال
                  </p>
                </div>
              </div>
            </div>

            {/* Loan Info */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <CreditCard className="w-6 h-6 text-bank-gold" />
                <h3 className="text-lg font-bold text-bank-navy">
                  تفاصيل القرض
                </h3>
              </div>
              <div className="space-y-3">
                <div>
                  <span className="text-sm text-gray-500">مبلغ القرض</span>
                  <p className="font-bold text-2xl text-bank-navy">
                    {application.loanAmount.toLocaleString("ar-SA")} ريال
                  </p>
                </div>
                <div>
                  <span className="text-sm text-gray-500">الغرض من القرض</span>
                  <p className="font-medium">{application.loanPurpose}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-500">تاريخ التقديم</span>
                  <p className="font-medium">
                    {new Date(application.createdAt).toLocaleDateString(
                      "ar-SA",
                      {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      }
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Info */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <div className="flex items-center gap-3 mb-4">
              <MessageSquare className="w-6 h-6 text-bank-gold" />
              <h3 className="text-lg font-bold text-bank-navy">
                معلومات الاتصال
              </h3>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <span className="text-sm text-gray-500">رقم الجوال</span>
                <p className="font-medium font-mono">
                  {application.phoneNumber}
                </p>
              </div>
              <div>
                <span className="text-sm text-gray-500">البريد الإلكتروني</span>
                <p className="font-medium">{application.email}</p>
              </div>
            </div>
          </div>

          {/* STAGE 3: Reviewer Notes Section (Only for privileged users) */}
          {hasReviewerAccess && (
            <div className="bg-gradient-to-br from-bank-navy/5 to-bank-gold/5 rounded-2xl shadow-xl p-8 border-2 border-bank-gold/30">
              <div className="flex items-center gap-3 mb-6">
                <Shield className="w-7 h-7 text-bank-gold" />
                <h3 className="text-xl font-bold text-bank-navy font-display">
                  ملاحظات المراجع الداخلي
                </h3>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  إضافة أو تعديل الملاحظات الداخلية
                </label>
                <textarea
                  value={reviewerNotes}
                  onChange={(e) => setReviewerNotes(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border-2 border-bank-navy/20 bg-white 
                           focus:border-bank-gold focus:ring-2 focus:ring-bank-gold/20 
                           transition-all duration-200 outline-none min-h-[150px]"
                  placeholder="اكتب ملاحظاتك هنا... (يدعم للتنسيق)"
                />
              </div>

              <div className="flex items-center gap-4">
                <HCaptcha
                  sitekey={"36245f56-3ebc-4f46-9e48-7e08197cce10"}
                  onVerify={onVerify}
                  onExpire={onExpire}
                  onError={onError}
                  ref={captchaRef}
                />
                <button
                  onClick={handleSaveNotes}
                  disabled={savingNotes}
                  className="btn-gold flex items-center gap-2 disabled:opacity-50"
                >
                  {savingNotes ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Send className="w-5 h-5" />
                  )}
                  حفظ الملاحظات
                </button>

                {notesSaved && (
                  <span className="text-green-600 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    تم الحفظ بنجاح
                  </span>
                )}
              </div>

              {/* Display saved notes (XSS vulnerable rendering) */}
              {application.reviewerNotes && (
                <div className="mt-6 p-4 bg-white rounded-lg border border-gray-200">
                  <h4 className="font-medium text-bank-navy mb-2">
                    الملاحظات المحفوظة:
                  </h4>
                  {/* VULNERABILITY: Rendering HTML directly - XSS point */}
                  <div
                    className="text-gray-700 prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{
                      __html: application.reviewerNotes,
                    }}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
