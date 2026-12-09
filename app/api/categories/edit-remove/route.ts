import { NextRequest, NextResponse } from "next/server";
import { fetchWithAuth } from "@/app/lib/api";

export async function POST(req: NextRequest) {
  try {
    const { categories } = await req.json();

    const filteredCategories = categories.filter(
      (category) => category.action !== "none",
    );

    // 1. Forward credentials to external backend
    const backendRes = await fetchWithAuth(`/categories/edit-remove-many`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categories: filteredCategories }),
    });

    if (!backendRes.ok) {
      const resData = await backendRes.json();
      return NextResponse.json(
        { error: resData.error + ": " + resData.message },
        { status: resData.status },
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
