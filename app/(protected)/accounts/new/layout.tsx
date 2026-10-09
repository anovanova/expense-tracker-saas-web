import type { Metadata } from "next";
import "../../../globals.css";

export const metadata: Metadata = {
  title: "New Accounts",
  description: "New Accounts page",
};

export default function NewAccountsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="h-full w-full flex flex-col py-5 px-14">
      <div>
        <h1 className="font-bold text-3xl">New Accounts</h1>
      </div>
      {children}
    </div>
  );
}
