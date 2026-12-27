"use client";
import { Button } from "@/components/ui/button";
import { useForm } from "@tanstack/react-form";
import * as z from "zod";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { X, Undo, Edit } from "lucide-react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { DynamicInput } from "@/components/ui/custom/dynamicInput";

type TransactionsFormValues = {
  transactions: {
    id: string;
    account_id: string;
    category_id: string;
    amount: string;
    action: string;
  }[];
};

interface Transaction {
  id: string;
  amount: string;
  category_id: string;
  account_id: string;
  action: string;
}

interface Option {
  label: string;
  value: string;
}

const transactionSchema = z.object({
  id: z.string(),
  action: z.string(),
  account_id: z.string().min(1, "Account is required"),

  category_id: z.string().min(1, "Category is required"),

  amount: z
    .string()
    .min(1, "Amount value should be greater than 0")
    .refine((val) => Number(val) !== 0, {
      message: "Amount value cannot be zero",
    })
    .regex(
      /^(0\.[0-9]+|[1-9][0-9]*(\.[0-9]+)?)$/,
      "Invalid format or leading zeros",
    ),
});

const transactionFormSchema = z.object({
  transactions: z
    .array(transactionSchema)
    .min(1, "At least one Transaction is required"),
});

export default function EditRemoveTransactionsForm({
  transactionsData,
  accountsData,
  categoriesData,
}: {
  transactionsData: Transaction[];
  accountsData: Option[];
  categoriesData: Option[];
}) {
  const router = useRouter();

  const form = useForm({
    defaultValues: {
      transactions: transactionsData,
    } satisfies TransactionsFormValues,

    validators: {
      onSubmit: transactionFormSchema,
    },

    onSubmit: async ({ value }) => {
      const response = await fetch("/api/transactions/edit-remove", {
        method: "POST",
        body: JSON.stringify(value),
      });

      const data = await response.json();
      if (data.success) {
        toast.success("Transactions Successfully Edited/Removed!");
        router.refresh();
        form.reset({ transactions: transactionsData });
      }
      if (data.error) {
        toast.error(data.error);
      }
    },
  });

  const handleEdit = (index: number) => {
    const transaction = transactionsData[index];

    const currentAction = form.getFieldValue(`transactions[${index}].action`);

    if (currentAction === "update") {
      // Reset only this account's fields
      form.setFieldValue(`transactions[${index}].amount`, transaction.amount);
      form.setFieldValue(
        `transactions[${index}].category_id`,
        transaction.category_id,
      );
      form.setFieldValue(
        `transactions[${index}].account_id`,
        transaction.account_id,
      );

      // Reset action
      form.setFieldValue(`transactions[${index}].action`, "none");
    } else {
      form.setFieldValue(`transactions[${index}].action`, "update");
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
      <form.Field name="transactions" mode="array">
        {(field) => (
          <div className="space-y-4">
            {field.state.value.map((_, index) => (
              <form.Subscribe
                key={index}
                selector={(state) => state.values.transactions[index]?.action}
              >
                {(action) => (
                  <div
                    className={`transition-colors duration-100 ease-in-out rounded-lg border p-4 flex gap-2 ${action === "delete" ? "bg-neutral-50" : ""}`}
                  >
                    <form.Field name={`transactions[${index}].amount`}>
                      {(subField) => {
                        const isInvalid =
                          subField.state.meta.isTouched &&
                          !subField.state.meta.isValid;

                        return (
                          <Field data-invalid={isInvalid}>
                            <FieldLabel>Amount</FieldLabel>

                            <DynamicInput
                              type={"amount"}
                              id={subField.name}
                              name={subField.name}
                              value={subField.state.value}
                              onBlur={subField.handleBlur}
                              onChange={(e) =>
                                subField.handleChange(e.target.value)
                              }
                              aria-invalid={isInvalid}
                              placeholder={"Enter Amount"}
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

                    <form.Field name={`transactions[${index}].account_id`}>
                      {(subField) => {
                        const isInvalid =
                          subField.state.meta.isTouched &&
                          !subField.state.meta.isValid;
                        return (
                          <Field data-invalid={isInvalid}>
                            <FieldLabel>Account</FieldLabel>

                            <DynamicInput
                              type="select"
                              value={subField.state.value}
                              onValueChange={(value) =>
                                subField.handleChange(String(value ?? ""))
                              }
                              options={accountsData}
                              disabled={action !== "update"}
                            />

                            {isInvalid && (
                              <FieldError errors={subField.state.meta.errors} />
                            )}
                          </Field>
                        );
                      }}
                    </form.Field>

                    <form.Field name={`transactions[${index}].category_id`}>
                      {(subField) => {
                        const isInvalid =
                          subField.state.meta.isTouched &&
                          !subField.state.meta.isValid;
                        return (
                          <Field data-invalid={isInvalid}>
                            <FieldLabel>Category</FieldLabel>

                            <DynamicInput
                              type="select"
                              value={subField.state.value}
                              onValueChange={(value) =>
                                subField.handleChange(String(value ?? ""))
                              }
                              options={categoriesData}
                              disabled={action !== "update"}
                            />

                            {isInvalid && (
                              <FieldError errors={subField.state.meta.errors} />
                            )}
                          </Field>
                        );
                      }}
                    </form.Field>

                    <form.Field name={`transactions[${index}].action`}>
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
