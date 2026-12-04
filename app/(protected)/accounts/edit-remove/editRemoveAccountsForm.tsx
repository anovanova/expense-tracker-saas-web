"use client";
import { Button } from "@/components/ui/button";
import { useForm } from "@tanstack/react-form";
import * as z from "zod";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { X, Undo, Edit } from "lucide-react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { DynamicInput } from "@/components/ui/custom/dynamicInput";

type AccountFormValues = {
  accounts: {
    id: string;
    name: string;
    type: string;
    action: string;
  }[];
};

interface Account {
  id: string;
  name: string;
  type: string;
  action: string;
}

const accountSchema = z.object({
  id: z.string(),
  action: z.string(),
  name: z.string().min(1, "Account Name is required"),

  type: z.string().min(1, "Type is required"),
});

const accountFormSchema = z.object({
  accounts: z.array(accountSchema).min(1, "At least one Account is required"),
});

export default function EditRemoveAccountsForm({
  accountsData,
}: {
  accountsData: Account[];
}) {
  const router = useRouter();

  const form = useForm({
    defaultValues: {
      accounts: accountsData,
    } satisfies AccountFormValues,

    validators: {
      onSubmit: accountFormSchema,
    },

    onSubmit: async ({ value }) => {
      const response = await fetch("/api/accounts/edit-remove", {
        method: "POST",
        body: JSON.stringify(value),
      });

      const data = await response.json();
      if (data.success) {
        toast.success("Accounts Successfully Edited/Removed!");
        router.refresh();
        form.reset({ accounts: accountsData });
      }
      if (data.error) {
        toast.error(data.error);
      }
    },
  });

  const handleEdit = (index: number) => {
    const account = accountsData[index];

    const currentAction = form.getFieldValue(`accounts[${index}].action`);

    if (currentAction === "update") {
      // Reset only this account's fields
      form.setFieldValue(`accounts[${index}].name`, account.name);
      form.setFieldValue(`accounts[${index}].type`, account.type);

      // Reset action
      form.setFieldValue(`accounts[${index}].action`, "none");
    } else {
      form.setFieldValue(`accounts[${index}].action`, "update");
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        void form.handleSubmit();
      }}
      className="space-y-6"
    >
      <form.Field name="accounts" mode="array">
        {(field) => (
          <div className="space-y-4">
            {field.state.value.map((_, index) => (
              <form.Subscribe
                key={index}
                selector={(state) => state.values.accounts[index]?.action}
              >
                {(action) => (
                  <div
                    className={`transition-colors duration-100 ease-in-out rounded-lg border p-4 flex gap-2 ${action === "delete" ? "bg-neutral-50" : ""}`}
                  >
                    <form.Field name={`accounts[${index}].name`}>
                      {(subField) => {
                        const isInvalid =
                          subField.state.meta.isTouched &&
                          !subField.state.meta.isValid;

                        return (
                          <Field data-invalid={isInvalid}>
                            <FieldLabel>Name</FieldLabel>

                            <DynamicInput
                              type={"text"}
                              id={subField.name}
                              name={subField.name}
                              value={subField.state.value}
                              onBlur={subField.handleBlur}
                              onChange={(e) =>
                                subField.handleChange(e.target.value)
                              }
                              aria-invalid={isInvalid}
                              placeholder={"Enter account name"}
                              autoComplete="off"
                              disabled={action !== "update"}
                            />

                            {isInvalid && (
                              <FieldError errors={subField.state.meta.errors} />
                            )}
                          </Field>
                        );
                      }}
                    </form.Field>

                    <form.Field name={`accounts[${index}].type`}>
                      {(subField) => {
                        const isInvalid =
                          subField.state.meta.isTouched &&
                          !subField.state.meta.isValid;
                        return (
                          <Field data-invalid={isInvalid}>
                            <FieldLabel>Type</FieldLabel>

                            <DynamicInput
                              type="select"
                              value={subField.state.value}
                              onValueChange={(value) =>
                                subField.handleChange(String(value ?? ""))
                              }
                              options={[
                                { label: "Cash", value: "CASH" },
                                { label: "Bank", value: "BANK" },
                                { label: "E Wallet", value: "E_WALLET" },
                                {
                                  label: "Credit Card",
                                  value: "CREDIT_CARD",
                                },
                                { label: "Investment", value: "INVESTMENT" },
                                { label: "Other", value: "OTHER" },
                              ]}
                              disabled={action !== "update"}
                            />

                            {isInvalid && (
                              <FieldError errors={subField.state.meta.errors} />
                            )}
                          </Field>
                        );
                      }}
                    </form.Field>

                    <form.Field name={`accounts[${index}].action`}>
                      {(subField) => (
                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            variant={
                              subField.state.value === "update"
                                ? "default"
                                : "outline"
                            }
                            size="sm"
                            onClick={() => handleEdit(index)}
                            disabled={action === "delete"}
                            className={"rounded-full p-1.5"}
                          >
                            <Edit />
                          </Button>
                          {action === "delete" ? (
                            <Button
                              type="button"
                              variant={"default"}
                              size="sm"
                              onClick={() => subField.handleChange("none")}
                              className={"rounded-full p-1.5"}
                            >
                              <Undo />
                            </Button>
                          ) : (
                            <Button
                              type="button"
                              variant={"destructive"}
                              size="sm"
                              onClick={() => subField.handleChange("delete")}
                              className={"rounded-full p-1.5"}
                              disabled={action === "update"}
                            >
                              <X />
                            </Button>
                          )}
                        </div>
                      )}
                    </form.Field>
                  </div>
                )}
              </form.Subscribe>
            ))}
          </div>
        )}
      </form.Field>

      <form.Subscribe
        selector={(state) => [state.canSubmit, state.isSubmitting]}
      >
        {([canSubmit, isSubmitting]) => {
          return (
            <div className="flex justify-end">
              <Button size="lg" type="submit" disabled={!canSubmit}>
                {isSubmitting ? "Submitting..." : "Submit"}
              </Button>
            </div>
          );
        }}
      </form.Subscribe>
    </form>
  );
}
