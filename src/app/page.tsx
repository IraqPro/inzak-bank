import Link from "next/link";
import { Building2, FileText, Shield, Users } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-bank-cream via-white to-bank-cream">
      {/* Header */}
      <header className="bg-bank-navy text-white shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-bank-gold rounded-lg flex items-center justify-center">
                <Building2 className="w-8 h-8 text-bank-navy" />
              </div>
              <div>
                <h1 className="text-2xl font-bold font-display">بنك إنزاك</h1>
                <p className="text-sm text-bank-gold">نظام إدارة القروض البنكية</p>
              </div>
            </div>
            <nav className="hidden md:flex items-center gap-6">
              <Link 
                href="/apply" 
                className="hover:text-bank-gold transition-colors"
              >
                تقديم طلب
              </Link>
              <Link 
                href="/status" 
                className="hover:text-bank-gold transition-colors"
              >
                متابعة الطلب
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bank-pattern opacity-5"></div>
        <div className="container mx-auto px-4 relative">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-5xl font-bold text-bank-navy mb-6 font-display animate-fade-in-up">
              نظام إنزاك لإدارة القروض البنكية
            </h2>
            <p className="text-xl text-gray-600 mb-8 animate-fade-in-up animate-delay-100">
              منصتك الموثوقة لتقديم طلبات القروض ومتابعتها بكل سهولة وأمان
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up animate-delay-200">
              <Link 
                href="/apply"
                className="btn-gold text-lg flex items-center justify-center gap-2"
              >
                <FileText className="w-5 h-5" />
                تقديم طلب قرض جديد
              </Link>
              <Link 
                href="/status"
                className="btn-primary text-lg flex items-center justify-center gap-2"
              >
                <Shield className="w-5 h-5" />
                متابعة حالة الطلب
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-white/50">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl shadow-lg gold-border animate-fade-in-up">
              <div className="w-14 h-14 bg-bank-navy/10 rounded-xl flex items-center justify-center mb-4">
                <FileText className="w-7 h-7 text-bank-navy" />
              </div>
              <h3 className="text-xl font-bold text-bank-navy mb-2">
                تقديم سريع
              </h3>
              <p className="text-gray-600">
                أكمل طلب القرض في دقائق معدودة من خلال نموذجنا المبسط
              </p>
            </div>
            
            <div className="bg-white p-8 rounded-2xl shadow-lg gold-border animate-fade-in-up animate-delay-100">
              <div className="w-14 h-14 bg-bank-navy/10 rounded-xl flex items-center justify-center mb-4">
                <Shield className="w-7 h-7 text-bank-navy" />
              </div>
              <h3 className="text-xl font-bold text-bank-navy mb-2">
                أمان عالي
              </h3>
              <p className="text-gray-600">
                بياناتك محمية بأحدث تقنيات التشفير والأمان المصرفي
              </p>
            </div>
            
            <div className="bg-white p-8 rounded-2xl shadow-lg gold-border animate-fade-in-up animate-delay-200">
              <div className="w-14 h-14 bg-bank-navy/10 rounded-xl flex items-center justify-center mb-4">
                <Users className="w-7 h-7 text-bank-navy" />
              </div>
              <h3 className="text-xl font-bold text-bank-navy mb-2">
                دعم متواصل
              </h3>
              <p className="text-gray-600">
                فريق خدمة العملاء متاح لمساعدتك على مدار الساعة
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-bank-navy text-white py-8 mt-16">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center gap-3 mb-4 md:mb-0">
              <Building2 className="w-8 h-8 text-bank-gold" />
              <span className="font-display text-lg">بنك إنزاك © 2024</span>
            </div>
            <div className="text-sm text-gray-400">
              نظام داخلي - الاستخدام للموظفين المصرح لهم فقط
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
