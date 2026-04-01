import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ResumeAI — Tailor Your Resume for Any Job in Seconds",
  description: "Paste your resume and a job description. AI instantly rewrites and optimizes your resume for ATS compatibility with a match score. Free resume tailor tool.",
  keywords: "resume tailor, ATS resume checker, optimize resume for job, AI resume writer, resume keyword optimizer, tailor resume for job, ATS score checker, resume builder AI, job application resume, free resume tool",
  openGraph: {
    title: "ResumeAI — Tailor Your Resume for Any Job in Seconds",
    description: "AI rewrites your resume for any specific job. Get an ATS compatibility score and keyword analysis instantly.",
    url: "https://resumeai.com",
    siteName: "ResumeAI",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "ResumeAI — Tailor Your Resume for Any Joeconds",
    description: "AI rewrites your resume for any specific job. ATS score + keyword matching in seconds.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  alternates: {
    canonical: "https://resumeai.com",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
