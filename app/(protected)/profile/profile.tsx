"use client";
import { Button } from "@/components/ui/button";
import { CircleUserRound, SquarePen, X } from "lucide-react";
import { useForm } from "@tanstack/react-form";
import * as z from "zod";
import { toast } from "sonner";
import { useState } from "react";
import { Field, FieldError, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

interface User {
  avatar_url: string | null;
  name: string;
  email: string;
}

const formSchema = z.object({
  name: z.string().min(1, "Name is required."),
});

export default function Profile(userData: User) {
  const [editToggle, setEditToggle] = useState(false);

  const form = useForm({
    defaultValues: {
      name: userData.name,
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      const response = await fetch("/api/users/update", {
        method: "PATCH",
        body: JSON.stringify(value),
      });

      const data = await response.json();
      if (data.success) {
        toast.success("Update Successfull!");
      } else {
        toast.error(data.error);
      }

      setEditToggle(false);
    },
  });

  const toggleEditHandler = () => {
    setEditToggle((val) => !val);
  };
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
      className="h-full"
    >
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
            <div
              className={
                !editToggle
                  ? "flex flex-col text-center relative"
                  : "flex text-center relative"
              }
            >
              {!editToggle ? (
                <h4 className="font-bold text-lg">{userData.name}</h4>
              ) : (
                <FieldGroup>
                  <form.Field name="name">
                    {(field) => {
                      const isInvalid =
                        field.state.meta.isTouched && !field.state.meta.isValid;
                      return (
                        <Field data-invalid={isInvalid}>
                          <Input
                            id={field.name}
                            name={field.name}
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(e) => field.handleChange(e.target.value)}
                            aria-invalid={isInvalid}
                            placeholder="Name"
                            autoComplete="off"
                          />
                          {isInvalid && (
                            <FieldError errors={field.state.meta.errors} />
                          )}
                        </Field>
                      );
                    }}
                  </form.Field>
                </FieldGroup>
              )}
              <div
                className={
                  !editToggle ? "absolute right-0" : " flex items-center"
                }
              >
                {!editToggle ? (
                  <Button
                    className={"rounded-full p-1.5"}
                    onClick={toggleEditHandler}
                    size={"sm"}
                    variant={"ghost"}
                  >
                    <SquarePen />
                  </Button>
                ) : (
                  <Button
                    className={"rounded-full p-1.5"}
                    onClick={toggleEditHandler}
                    size={"sm"}
                    variant={"destructive"}
                  >
                    <X />
                  </Button>
                )}
              </div>
            </div>

            <p className="font-normal text-neutral-500">{userData.email}</p>
          </div>
          <div className="w-full bg-sidebar rounded-md absolute shadow-md bottom-0 flex justify-end gap-1 p-5 ">
            <Button size={"lg"} variant={"secondary"}>
              Back
            </Button>
            <form.Subscribe
              selector={(state) => [state.canSubmit, state.isSubmitting]}
            >
              {([canSubmit, isSubmitting]) => {
                return (
                  <>
                    <Button size={"lg"} type="submit" disabled={!canSubmit}>
                      {isSubmitting ? "Saving..." : "Save"}
                    </Button>
                  </>
                );
              }}
            </form.Subscribe>
          </div>
        </div>
      </div>
    </form>
  );
}
