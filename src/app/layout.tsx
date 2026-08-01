import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
// استيراد مكون الإشعارات
import { Toaster } from 'react-hot-toast';

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Admin Appointments",
  description: "Admin Dashboard for appointments",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="fr">
        <body className={inter.className}>
          {children}
          {/* إضافة مكون الإشعارات في أسفل الصفحة (سيظهر فوق كل شيء) */}
          <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        </body>
      </html>
    </ClerkProvider>
  );
}