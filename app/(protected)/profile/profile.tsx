"use client";
import { Button } from "@/components/ui/button";
import { CircleUserRound, SquarePen } from "lucide-react";
import { useForm } from "@tanstack/react-form";
import * as z from "zod";

interface User {
  avatar_url: string | null;
  name: string;
  email: string;
}

const formSchema = z.object({
  name: z.string().min(1, "Name is required."),
});

export default function Profile(userData: User) {
  return (
    <div className="h-full">
      <div className="h-full flex flex-col flex-1 items-center justify-center relative">
        <div>
          {userData.avatar_url === null ? (
            <CircleUserRound size={150} />
          ) : (
            <></>
          )}
          <div className="flex justify-center">
            <Button>Change Avatar</Button>
          </div>
        </div>
        <div className="flex flex-col text-center mt-5">
          <div className="flex flex-col text-center relative">
            <h4 className="font-bold text-lg">{userData.name}</h4>
            <div className="absolute -right-1">
              <Button size={"sm"} variant={"ghost"}>
                <SquarePen />
              </Button>
            </div>
          </div>

          <p className="font-normal text-neutral-500">{userData.email}</p>
        </div>
        <div className="w-full bg-sidebar rounded-md absolute shadow-md bottom-0 flex justify-end gap-1 p-5 ">
          <Button size={"lg"} variant={"destructive"}>
            Back
          </Button>
          <Button size={"lg"}>Save</Button>
        </div>
      </div>
    </div>
  );
}
