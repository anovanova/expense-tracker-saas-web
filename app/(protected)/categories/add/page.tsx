import { fetchWithAuth } from "@/app/lib/api";
import { Key } from "react";
import AddCategoriesForm from "./addCategoriesForm";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function CategoriesPage() {
  const data = await fetchWithAuth(`/categories`);
  const categoriesData = await data.json();

  return (
    <div className="h-full">
      <div className="p-4 border mt-4 mb-6 rounded-lg">
        <Table>
          <TableCaption>A list of your category.</TableCaption>
          <TableHeader className="text-2xl">
            <TableRow>
              <TableHead>Category Name</TableHead>
              <TableHead>Category Type</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categoriesData.map(
              (item: { id: Key; name: string; type: string }) => {
                return (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>{item.type}</TableCell>
                  </TableRow>
                );
              },
            )}
          </TableBody>
        </Table>
      </div>

      <div className="p-4 border rounded-lg">
        <AddCategoriesForm />
      </div>
    </div>
  );
}
