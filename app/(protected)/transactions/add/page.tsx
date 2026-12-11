import { fetchWithAuth } from "@/app/lib/api";
import AddTransactionsForm from "./addTransactionsForm";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface Transaction {
  id: string;
  amount: number;
  category: {
    name: string;
    type: string;
  };
  account: {
    name: string;
    type: string;
  };
  createdAt: string;
}

export default async function TransactionsPage() {
  const data = await fetchWithAuth(`/transactions`);
  const transactionsData = await data.json();

  return (
    <div className="h-full">
      <div className="p-4 border mt-4 mb-6 rounded-lg">
        <Table>
          <TableCaption>A list of your recent transactions.</TableCaption>
          <TableHeader className="text-2xl">
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Account</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactionsData.length > 0 ? (
              transactionsData.map((item: Transaction) => (
                <TableRow key={item.id}>
                  <TableCell>
                    {new Date(item.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>{item.account.name}</TableCell>
                  <TableCell>{item.category.name}</TableCell>
                  <TableCell className=" font-semibold">
                    {item.amount}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-neutral-500">
                  No transactions found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="p-4 border rounded-lg">
        <AddTransactionsForm />
      </div>
    </div>
  );
}
