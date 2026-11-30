import { fetchWithAuth } from "@/app/lib/api";
import { Key } from "react";
import AddAccountsForm from "./addAccountsForm";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function AccountsPage() {
  const data = await fetchWithAuth(`/accounts`);
  const accountsData = await data.json();

  return (
    <div className="h-full">
      <div className="p-4 border mt-4 mb-6 rounded-lg">
        <Table>
          <TableCaption>A list of your accounts.</TableCaption>
          <TableHeader className="text-2xl">
            <TableRow>
              <TableHead>Account Name</TableHead>
              <TableHead>Account Type</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {accountsData.map(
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
        <AddAccountsForm />
      </div>
    </div>
  );
}
