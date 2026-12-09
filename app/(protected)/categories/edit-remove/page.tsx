import { fetchWithAuth } from "@/app/lib/api";
import EditRemoveCategoriesForm from "./editRemoveCategoriesForm";

type CategoryAction = "update" | "delete" | "none";

type CategoryFormData = {
  id: string;
  name: string;
  type: string;
  action: CategoryAction;
};

export default async function EditRemoveCategoriesPage() {
  const data = await fetchWithAuth(`/categories`);
  const categoriesData = await data.json();

  const initialValues: CategoryFormData[] = categoriesData.map((category) => ({
    ...category,
    action: "none",
  }));

  return (
    <div className="h-full">
      <div className="p-4 border my-4 mb-6 rounded-lg">
        <EditRemoveCategoriesForm categoriesData={initialValues} />
      </div>
    </div>
  );
}
