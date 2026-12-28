import { NextRequest, NextResponse } from "next/server";
import { fetchWithAuth } from "@/app/lib/api";
import { jwtDecode } from "@/app/lib/jwtDecode";

export async function POST(req: NextRequest) {
  try {
    const { categories } = await req.json();
    const { userId } = await jwtDecode();

    // 1. Forward credentials to external backend
    const backendRes = await fetchWithAuth(
      `/categories/create-many/${userId}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categories }),
      },
    );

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
