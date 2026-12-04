import { fetchWithAuth } from "@/app/lib/api";
import EditRemoveAccountsForm from "./editRemoveAccountsForm";

type AccountAction = "update" | "delete" | "none";

type AccountFormData = {
  id: string;
  name: string;
  type: string;
  action: AccountAction;
};

export default async function EditRemoveAccountsPage() {
  const data = await fetchWithAuth(`/accounts`);
  const accountsData = await data.json();

  const initialValues: AccountFormData[] = accountsData.map((account) => ({
    ...account,
    action: "none",
  }));

  return (
    <div className="h-full">
      <div className="p-4 border my-4 mb-6 rounded-lg">
        <EditRemoveAccountsForm accountsData={initialValues} />
      </div>
    </div>
  );
}
