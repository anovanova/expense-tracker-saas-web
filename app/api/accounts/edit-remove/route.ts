import { NextRequest, NextResponse } from "next/server";
import { fetchWithAuth } from "@/app/lib/api";

export async function POST(req: NextRequest) {
  try {
    const { accounts } = await req.json();

    const filteredAccounts = accounts.filter(
      (account) => account.action !== "none",
    );

    // 1. Forward credentials to external backend
    const backendRes = await fetchWithAuth(`/accounts/edit-remove-many`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accounts: filteredAccounts }),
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
