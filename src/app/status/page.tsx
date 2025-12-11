"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Building2, ChevronLeft, Search, Loader2 } from "lucide-react";

export default function StatusPage() {
  const router = useRouter();
  const [applicationId, setApplicationId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const trimmedId = applicationId.trim();
    if (!trimmedId) {
      setError("يرجى إدخال رقم الطلب");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`/api/applications/${trimmedId}`);
      
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "الطلب غير موجود");
      }

      router.push(`/application/${trimmedId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع");
      setLoading(false);
    }
  };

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
                <p className="text-sm text-bank-gold">نظام إدارة القروض البنكية</p>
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
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-md mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-bank-navy mb-3 font-display">
              متابعة حالة الطلب
            </h2>
            <p className="text-gray-600">
              أدخل رقم الطلب للاطلاع على حالته
            </p>
          </div>

          <form
            onSubmit={handleSearch}
            className="bg-white rounded-2xl shadow-xl p-8 gold-border"
          >
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
                {error}
              </div>
            )}

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                رقم الطلب
              </label>
              <input
                type="text"
                value={applicationId}
                onChange={(e) => setApplicationId(e.target.value)}
                className="form-input text-center font-mono text-lg"
                placeholder="APP-2024-0001"
                dir="ltr"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-gold text-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  جاري البحث...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  البحث عن الطلب
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-gray-500 text-sm mb-4">
              لم تقدم طلباً بعد؟
            </p>
            <Link
              href="/apply"
              className="btn-primary inline-flex items-center gap-2"
            >
              تقديم طلب جديد
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
