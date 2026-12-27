import { fetchWithAuth } from "@/app/lib/api";
import EditRemoveTransactionsForm from "./editRemoveTransactionsForm";
import { Account } from "@/app/types/accounts";
import { Category } from "@/app/types/categories";

type TransactionAction = "update" | "delete" | "none";

type TransactionFormData = {
  id: string;
  amount: string;
  category_id: string;
  account_id: string;
  action: TransactionAction;
};

export default async function EditRemoveTransactionsPage() {
  const data = await fetchWithAuth(`/transactions`);
  const transactionsData = await data.json();

  const initialValues: TransactionFormData[] = transactionsData.map(
    (transaction) => ({
      ...transaction,
      action: "none",
    }),
  );

  const fetchedAccountsData = await fetchWithAuth(`/accounts`);
  const accountsData: Account[] = await fetchedAccountsData.json();

  const fetchedCategoriesData = await fetchWithAuth(`/categories`);
  const categoriesData: Category[] = await fetchedCategoriesData.json();

  const accountOptions = accountsData.map((item) => {
    return {
      label: item.name,
      value: item.id,
    };
  });

  const categoriesOptions = categoriesData.map((item) => {
    return {
      label: item.name,
      value: item.id,
    };
  });

  return (
    <div className="h-full">
      <div className="p-4 border my-4 mb-6 rounded-lg">
        <EditRemoveTransactionsForm
          transactionsData={initialValues}
          accountsData={accountOptions}
          categoriesData={categoriesOptions}
        />
      </div>
    </div>
  );
}
