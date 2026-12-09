import type { Metadata } from "next";
import "../../../globals.css";

export const metadata: Metadata = {
  title: "Add Categories",
  description: "Add Categories page",
};

export default function AddCategoriesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="h-full w-full flex flex-col py-5 px-14">
      <div className="text-center">
        <h2 className="font-bold text-2xl">Add Categories</h2>
      </div>
      {children}
    </div>
  );
}
