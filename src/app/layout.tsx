import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CliniGuide AI · Structured Health Assistance & Clinical Triage",
  description:
    "Full-stack AI-Based Health Assistance System with multi-parameter clinical intake, adaptive doctor-style follow-up questioning, and structured triage reports.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F8FAFC] font-sans text-[#0F172A] antialiased selection:bg-blue-100 selection:text-blue-900">
        {children}
      </body>
    </html>
  );
}
