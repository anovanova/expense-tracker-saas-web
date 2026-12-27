"use client";
import { useRouter } from "next/navigation";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";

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

export default function Transactions({
  transactionsData,
}: {
  transactionsData: Transaction[];
}) {
  const router = useRouter();

  const handleClick = () => {
    router.push("/transactions/add");
  };

  const handleEditRemoveClick = () => {
    router.push("/transactions/edit-remove");
  };

  return (
    <div className="w-full h-full relative">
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
