"use client";
import { Button } from "@/components/ui/button";

interface Account {
  id: string;
  name: string;
  type: string;
}

export default function Accounts({
  accountsData,
}: {
  accountsData: Account[];
}) {
  return (
    <div className="w-full h-full relative">
      <div>
        {accountsData.map((item) => (
          <div key={item.id}>
            {item.name}
            {item.type}
          </div>
        ))}
      </div>
      <div className="w-full bg-sidebar rounded-md absolute shadow-md bottom-0 flex justify-end gap-1 p-5 ">
        <Button size={"lg"}>Add</Button>
      </div>
    </div>
  );
}
