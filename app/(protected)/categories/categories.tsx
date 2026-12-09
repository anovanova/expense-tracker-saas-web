"use client";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Key } from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface Category {
  id: string;
  name: string;
  type: string;
}

export default function Categories({
  categoriesData,
}: {
  categoriesData: Category[];
}) {
  const router = useRouter();

  const handleClick = () => {
    router.push("/categories/add");
  };

  const handleEditRemoveClick = () => {
    router.push("/categories/edit-remove");
  };

  return (
    <div className="w-full h-full relative">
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
            {categoriesData.length > 0 ? (
              categoriesData.map(
                (item: { id: Key; name: string; type: string }) => {
                  return (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell>{item.type}</TableCell>
                    </TableRow>
                  );
                },
              )
            ) : (
              <TableRow>
                <TableCell colSpan={2} className="text-center text-neutral-500">
                  No Categories Data
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="w-full bg-sidebar rounded-md absolute shadow-md bottom-0 flex justify-end gap-1 p-5 ">
        <Button size={"lg"} onClick={handleEditRemoveClick}>
          Edit/Remove
        </Button>
        <Button size={"lg"} onClick={handleClick}>
          Add
        </Button>
      </div>
    </div>
  );
}
