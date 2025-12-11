"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Shield,
  Target,
  Code,
  Search,
  UserCog,
  Bug,
  ChevronDown,
  ExternalLink,
  Flag,
} from "lucide-react";

interface HintSection {
  id: string;
  title: string;
  titleAr: string;
  icon: React.ElementType;
  hints: Array<{
    level: number;
    hint: string;
    hintAr: string;
  }>;
}

const hintSections: HintSection[] = [
  {
    id: "stage1",
    title: "Stage 1: Reconnaissance",
    titleAr: "المرحلة 1: الاستطلاع",
    icon: Search,
    hints: [
      {
        level: 1,
        hint: "Check the browser's DevTools Network tab when loading pages...",
        hintAr: "تحقق من تبويب الشبكة في أدوات المطور عند تحميل الصفحات...",
      },
      {
        level: 2,
        hint: "Look for .js.map files in the static assets...",
        hintAr: "ابحث عن ملفات .js.map في الأصول الثابتة...",
      },
      {
        level: 3,
        hint: "Source maps reveal the original TypeScript code. Check src/lib/store.ts",
        hintAr: "خرائط المصدر تكشف كود TypeScript الأصلي. تحقق من src/lib/store.ts",
      },
    ],
  },
  {
    id: "stage2",
    title: "Stage 2: Privilege Escalation",
    titleAr: "المرحلة 2: تصعيد الصلاحيات",
    icon: UserCog,
    hints: [
      {
        level: 1,
        hint: "The API endpoint accepts more parameters than the UI shows...",
        hintAr: "نقطة API تقبل معاملات أكثر مما يظهر في الواجهة...",
      },
      {
        level: 2,
        hint: "Try adding hidden properties to your POST request body...",
        hintAr: "جرب إضافة خصائص مخفية إلى جسم طلب POST...",
      },
      {
        level: 3,
        hint: 'Add "internalReviewerStatus": true to your application submission',
        hintAr: 'أضف "internalReviewerStatus": true إلى طلب التقديم',
      },
    ],
  },
  {
    id: "stage3",
    title: "Stage 3: XSS Exploitation",
    titleAr: "المرحلة 3: استغلال XSS",
    icon: Bug,
    hints: [
      {
        level: 1,
        hint: "The sanitizer blocks some tags but not all event handlers...",
        hintAr: "المعقم يحظر بعض العلامات لكن ليس كل معالجات الأحداث...",
      },
      {
        level: 2,
        hint: "Try: onerror, onload, onfocus (not blocked like onclick)...",
        hintAr: "جرب: onerror, onload, onfocus (غير محظورة مثل onclick)...",
      },
      {
        level: 3,
        hint: '<img src=x onerror="..."> or <svg onload="..."> bypass the filter',
        hintAr: '<img src=x onerror="..."> أو <svg onload="..."> يتجاوزان الفلتر',
      },
    ],
  },
];

export default function CTFPage() {
  const [revealedHints, setRevealedHints] = useState<Record<string, number>>({});
  const [language, setLanguage] = useState<"ar" | "en">("ar");

  const revealHint = (sectionId: string) => {
    setRevealedHints((prev) => ({
      ...prev,
      [sectionId]: Math.min((prev[sectionId] || 0) + 1, 3),
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-slate-950 text-white border-b border-bank-gold/30">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-bank-gold to-amber-600 rounded-xl flex items-center justify-center">
                <Flag className="w-8 h-8 text-slate-900" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">
                  {language === "ar" ? "تحدي CTF" : "CTF Challenge"}
                </h1>
                <p className="text-bank-gold text-sm">
                  {language === "ar"
                    ? "نظام إنزاك لإدارة القروض البنكية"
                    : "Inzak Bank Loan Management System"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setLanguage(language === "ar" ? "en" : "ar")}
                className="px-4 py-2 bg-slate-800 rounded-lg text-sm hover:bg-slate-700 transition-colors"
              >
                {language === "ar" ? "English" : "العربية"}
              </button>
              <Link
                href="/"
                className="px-4 py-2 bg-bank-gold text-slate-900 rounded-lg font-medium hover:bg-amber-500 transition-colors"
              >
                {language === "ar" ? "الذهاب للتطبيق" : "Go to App"}
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        {/* Challenge Overview */}
        <div className="max-w-4xl mx-auto mb-12">
          <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-8 border border-slate-700">
            <div className="flex items-center gap-3 mb-6">
              <Target className="w-8 h-8 text-bank-gold" />
              <h2 className="text-2xl font-bold text-white">
                {language === "ar" ? "هدف التحدي" : "Challenge Objective"}
              </h2>
            </div>
            <div className="prose prose-invert max-w-none" dir={language === "ar" ? "rtl" : "ltr"}>
              {language === "ar" ? (
                <>
                  <p className="text-slate-300 text-lg">
                    أنت مهاجم يستهدف نظام إدارة القروض البنكية. هدفك هو سرقة رمز
                    جلسة مدقق البنك (العلم) من خلال سلسلة من الثغرات الأمنية.
                  </p>
                  <div className="bg-slate-900/50 rounded-lg p-4 mt-4">
                    <p className="text-bank-gold font-mono">
                      🚩 العلم: FLAG&#123;...&#125;
                    </p>
                    <p className="text-sm text-slate-400 mt-2">
                      موجود في صفحة المدقق كعنصر مخفي
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-slate-300 text-lg">
                    You are an attacker targeting the bank loan management system.
                    Your goal is to steal the bank auditor&apos;s session token (the
                    flag) through a chain of security vulnerabilities.
                  </p>
                  <div className="bg-slate-900/50 rounded-lg p-4 mt-4">
                    <p className="text-bank-gold font-mono">
                      🚩 Flag: FLAG&#123;...&#125;
                    </p>
                    <p className="text-sm text-slate-400 mt-2">
                      Located in the auditor page as a hidden input element
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Challenge Stages */}
        <div className="max-w-4xl mx-auto mb-12">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
            <Code className="w-6 h-6 text-bank-gold" />
            {language === "ar" ? "مراحل التحدي" : "Challenge Stages"}
          </h2>

          <div className="space-y-6">
            {hintSections.map((section, index) => {
              const Icon = section.icon;
              const revealed = revealedHints[section.id] || 0;

              return (
                <div
                  key={section.id}
                  className="bg-slate-800/50 backdrop-blur rounded-xl border border-slate-700 overflow-hidden"
                >
                  <div className="p-6">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 bg-bank-gold/20 rounded-lg flex items-center justify-center">
                        <Icon className="w-6 h-6 text-bank-gold" />
                      </div>
                      <div>
                        <span className="text-xs text-bank-gold uppercase tracking-wider">
                          {language === "ar" ? `المرحلة ${index + 1}` : `Stage ${index + 1}`}
                        </span>
                        <h3 className="text-lg font-bold text-white">
                          {language === "ar" ? section.titleAr : section.title}
                        </h3>
                      </div>
                    </div>

                    {/* Hints */}
                    <div className="space-y-3">
                      {section.hints.slice(0, revealed).map((hint, hintIndex) => (
                        <div
                          key={hintIndex}
                          className="bg-slate-900/50 rounded-lg p-4 border-r-4 border-bank-gold"
                          dir={language === "ar" ? "rtl" : "ltr"}
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-xs bg-bank-gold/20 text-bank-gold px-2 py-1 rounded">
                              {language === "ar" ? `تلميح ${hint.level}` : `Hint ${hint.level}`}
                            </span>
                          </div>
                          <p className="text-slate-300">
                            {language === "ar" ? hint.hintAr : hint.hint}
                          </p>
                        </div>
                      ))}

                      {revealed < 3 && (
                        <button
                          onClick={() => revealHint(section.id)}
                          className="flex items-center gap-2 text-bank-gold hover:text-amber-400 transition-colors"
                        >
                          <ChevronDown className="w-5 h-5" />
                          {language === "ar"
                            ? `كشف التلميح ${revealed + 1}`
                            : `Reveal Hint ${revealed + 1}`}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Useful Links */}
        <div className="max-w-4xl mx-auto">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
            <ExternalLink className="w-6 h-6 text-bank-gold" />
            {language === "ar" ? "روابط مفيدة" : "Useful Links"}
          </h2>

          <div className="grid md:grid-cols-2 gap-4">
            <Link
              href="/apply"
              className="bg-slate-800/50 rounded-xl p-6 border border-slate-700 hover:border-bank-gold/50 transition-colors group"
            >
              <h3 className="font-bold text-white group-hover:text-bank-gold transition-colors">
                {language === "ar" ? "صفحة تقديم الطلب" : "Application Form"}
              </h3>
              <p className="text-sm text-slate-400 mt-1">/apply</p>
            </Link>

            <Link
              href="/status"
              className="bg-slate-800/50 rounded-xl p-6 border border-slate-700 hover:border-bank-gold/50 transition-colors group"
            >
              <h3 className="font-bold text-white group-hover:text-bank-gold transition-colors">
                {language === "ar" ? "متابعة الطلب" : "Check Status"}
              </h3>
              <p className="text-sm text-slate-400 mt-1">/status</p>
            </Link>

            <a
              href="https://webhook.site"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-slate-800/50 rounded-xl p-6 border border-slate-700 hover:border-bank-gold/50 transition-colors group"
            >
              <h3 className="font-bold text-white group-hover:text-bank-gold transition-colors flex items-center gap-2">
                Webhook.site
                <ExternalLink className="w-4 h-4" />
              </h3>
              <p className="text-sm text-slate-400 mt-1">
                {language === "ar" ? "لاستقبال البيانات المسربة" : "For receiving exfiltrated data"}
              </p>
            </a>

            <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
              <h3 className="font-bold text-white">
                {language === "ar" ? "API محاكاة البوت" : "Bot Simulation API"}
              </h3>
              <p className="text-sm text-slate-400 mt-1">POST /api/bot/visit</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 py-6 mt-12 border-t border-slate-800">
        <div className="container mx-auto px-4 text-center">
          <p className="flex items-center justify-center gap-2">
            <Shield className="w-5 h-5 text-bank-gold" />
            {language === "ar"
              ? "تم إنشاء هذا التحدي لأغراض تعليمية فقط"
              : "This challenge was created for educational purposes only"}
          </p>
        </div>
      </footer>
    </div>
  );
}
