import { NextRequest, NextResponse } from "next/server";
import { fetchWithAuth } from "@/app/lib/api";

export async function POST(req: NextRequest) {
  try {
    const { transactions } = await req.json();

    const filteredTransactions = transactions.filter(
      (transaction) => transaction.action !== "none",
    );

    const removedTransactionFields = filteredTransactions.map((item) => {
      return {
        id: item.id,
        amount: item.amount,
        category_id: item.category_id,
        account_id: item.account_id,
        action: item.action,
      };
    });

    // 1. Forward credentials to external backend
    const backendRes = await fetchWithAuth(`/transactions/edit-remove-many`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ transactions: removedTransactionFields }),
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
