import type { Metadata } from "next";
import "../../../globals.css";

export const metadata: Metadata = {
  title: "Add Accounts",
  description: "Add Accounts page",
};

export default function AddAccountsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="h-full w-full flex flex-col py-5 px-14">
      <div className="text-center">
        <h2 className="font-bold text-2xl">Add Accounts</h2>
      </div>
      {children}
    </div>
  );
}
