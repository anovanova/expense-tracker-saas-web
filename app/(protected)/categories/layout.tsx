import type { Metadata } from "next";
import "../../globals.css";

export const metadata: Metadata = {
  title: "Categories",
  description: "Categories page",
};

export default function CategoriesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="h-full w-full flex flex-col py-5 px-14">
      <div>
        <h1 className="font-bold text-3xl">Categories</h1>
      </div>
      {children}
    </div>
  );
}
