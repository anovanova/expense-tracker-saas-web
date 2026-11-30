import { fetchWithAuth } from "@/app/lib/api";
import Accounts from "./accounts";

export default async function AccountsPage() {
  const data = await fetchWithAuth(`/accounts`);
  const accountsData = await data.json();

  return (
    <div className="h-full">
      <Accounts accountsData={accountsData} />
    </div>
  );
}
