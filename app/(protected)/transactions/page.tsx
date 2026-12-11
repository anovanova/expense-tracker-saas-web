import { fetchWithAuth } from "@/app/lib/api";
import Transactions from "./transactions";

export default async function TransactionsPage() {
  const data = await fetchWithAuth(`/transactions`);
  const transactionsData = await data.json();

  return (
    <div className="h-full">
      <Transactions transactionsData={transactionsData} />
    </div>
  );
}
