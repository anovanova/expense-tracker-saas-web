"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useForm } from "@tanstack/react-form";
import * as z from "zod";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { DynamicInput } from "@/components/ui/custom/dynamicInput";
import { toast } from "sonner";
import { redirect, RedirectType } from "next/navigation";

const formSchema = z.object({
  email: z.email().min(3, "Email must be at least 5 characters."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

const inputs = [
  {
    type: "text" as const,
    name: "email" as const,
    label: "Email",
    placeholder: "email@example.com",
  },
  {
    type: "password" as const,
    name: "password" as const,
    label: "Password",
  },
];

export default function Login() {
  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(value),
      });

      const data = await response.json();
      if (data.success) {
        redirect("/dashboard", RedirectType.push);
      }
      toast.error(data.error);
    },
  });

  const handleRegister = (e) => {
    e.preventDefault();
    redirect("/register", RedirectType.push);
  };

  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-center py-32 px-16  dark:bg-black sm:items-start">
        <Card className="w-full max-w-sm mx-auto">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              form.handleSubmit();
            }}
          >
            <CardHeader className="my-5 text-center">
              <CardTitle className="text-lg">
                <span className="font-bold">Login</span> to your account
              </CardTitle>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                {inputs.map((item) => (
                  <form.Field name={item.name} key={item.name}>
                    {(field) => {
                      const isInvalid =
                        field.state.meta.isTouched && !field.state.meta.isValid;
                      return (
                        <Field data-invalid={isInvalid}>
                          <FieldLabel htmlFor={field.name}>
                            {item.label}
                          </FieldLabel>
                          <DynamicInput
                            type={item.type}
                            id={field.name}
                            name={field.name}
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(e) => field.handleChange(e.target.value)}
                            aria-invalid={isInvalid}
                            placeholder={item.placeholder}
                            autoComplete="off"
                          />
                          {isInvalid && (
                            <FieldError errors={field.state.meta.errors} />
                          )}
                        </Field>
                      );
                    }}
                  </form.Field>
                ))}
                <div className="flex justify-end mb-4">
                  <a
                    href="#"
                    className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                  >
                    Forgot your password?
                  </a>
                </div>
              </FieldGroup>
            </CardContent>
            <CardFooter className="flex-col gap-2">
              <form.Subscribe
                selector={(state) => [state.canSubmit, state.isSubmitting]}
              >
                {([canSubmit, isSubmitting]) => {
                  return (
                    <>
                      <Button
                        size="lg"
                        type="submit"
                        className="w-full"
                        disabled={!canSubmit}
                      >
                        {isSubmitting ? "Submitting..." : "Login"}
                      </Button>
                      <Button
                        size="lg"
                        variant="outline"
                        className="w-full"
                        onClick={handleRegister}
                      >
                        Register
                      </Button>
                    </>
                  );
                }}
              </form.Subscribe>
            </CardFooter>
          </form>
        </Card>
      </main>
    </div>
  );
}
