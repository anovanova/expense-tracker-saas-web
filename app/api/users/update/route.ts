import { NextRequest, NextResponse } from "next/server";
import { fetchWithAuth } from "@/app/lib/api";
import { jwtDecode } from "@/app/lib/jwtDecode";

export async function PATCH(req: NextRequest) {
  try {
    const { name } = await req.json();
    const userId = await jwtDecode();

    // 1. Forward credentials to external backend
    const backendRes = await fetchWithAuth(`/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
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
    console.log(error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
