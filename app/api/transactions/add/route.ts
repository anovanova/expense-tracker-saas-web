import { NextRequest, NextResponse } from "next/server";
import { fetchWithAuth } from "@/app/lib/api";
import { jwtDecode } from "@/app/lib/jwtDecode";

export async function POST(req: NextRequest) {
  try {
    const { userId } = await jwtDecode();
    const { transactions } = await req.json();

    // Forward request to backend for creating transactions
    const backendRes = await fetchWithAuth(
      `/transactions/create-many/${userId}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactions }),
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
