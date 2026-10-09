import { fetchWithAuth } from "@/app/lib/api";

export default async function AccountsPage() {
  const data = await fetchWithAuth(`/accounts`);
  const accountsData = await data.json();

  return <div className="h-full"></div>;
}
