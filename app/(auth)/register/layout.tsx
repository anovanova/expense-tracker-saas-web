import type { Metadata } from "next";
import "../../globals.css";

export const metadata: Metadata = {
  title: "Register",
  description: "Register page",
};

export default function RegisterLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <div className="min-h-screen flex flex-col">{children}</div>;
}
