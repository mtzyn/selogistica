import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Panel - SE LOGÍSTICA",
  description: "Panel administrativo para gestión de boletines masivos",
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      {children}
    </>
  );
}