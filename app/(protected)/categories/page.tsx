import { fetchWithAuth } from "@/app/lib/api";
import Categories from "./categories";

export default async function AccountsPage() {
  const data = await fetchWithAuth(`/categories`);
  const categoriesData = await data.json();

  return (
    <div className="h-full">
      <Categories categoriesData={categoriesData} />
    </div>
  );
}
