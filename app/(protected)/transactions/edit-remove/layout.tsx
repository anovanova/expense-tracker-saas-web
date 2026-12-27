import type { Metadata } from "next";
import "../../../globals.css";

export const metadata: Metadata = {
  title: "Edit/Remove Transactions",
  description: "Edit/Remove Transactions page",
};

export default function EditRemoveTransactionsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="h-full w-full flex flex-col py-5 px-14">
      <div className="text-center">
        <h2 className="font-bold text-2xl">Edit/Remove Transactions</h2>
      </div>
      {children}
    </div>
  );
}
