import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "סטודיו המסכים",
  description: "הוספת מסכים לבית הכנסת ועיצובם בשיחה בעברית",
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
