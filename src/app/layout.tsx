import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "نظام إنزاك لإدارة القروض البنكية",
  description: "النظام الداخلي لإدارة طلبات القروض البنكية - بنك إنزاك",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen bg-bank-cream font-arabic antialiased">
        {children}
      </body>
    </html>
  );
}
