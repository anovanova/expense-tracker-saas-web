"use client";
import { Button } from "@/components/ui/button";
import { useForm } from "@tanstack/react-form";
import * as z from "zod";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { X, Plus } from "lucide-react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { DynamicInput } from "@/components/ui/custom/dynamicInput";

type TransactionsFormValues = {
  transactions: {
    account_id: string;
    category_id: string;
    amount: string;
  }[];
};

interface Option {
  label: string;
  value: string;
}

const transactionSchema = z.object({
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

export default function AddTransactionsForm({
  accountsData,
  categoriesData,
}: {
  accountsData: Option[];
  categoriesData: Option[];
}) {
  const router = useRouter();
  const form = useForm({
    defaultValues: {
      transactions: [
        {
          account_id: "",
          category_id: "",
          amount: "0",
        },
      ],
    } satisfies TransactionsFormValues,

    validators: {
      onSubmit: transactionFormSchema,
    },

    onSubmit: async ({ value }) => {
      const response = await fetch("/api/transactions/add", {
        method: "POST",
        body: JSON.stringify(value),
      });

      const data = await response.json();
      if (data.success) {
        toast.success("Transactions Successfully Added!");
        form.reset();
        router.refresh();
      }
      if (data.error) {
        toast.error(data.error);
      }
    },
  });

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
              <div key={index} className="rounded-lg border p-4 flex gap-2">
                {/* Title */}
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
                          placeholder={"Enter amount"}
                          autoComplete="off"
                        />

                        {isInvalid && (
                          <FieldError errors={subField.state.meta.errors} />
                        )}
                      </Field>
                    );
                  }}
                </form.Field>

                {/* Description */}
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
                        />

                        {isInvalid && (
                          <FieldError errors={subField.state.meta.errors} />
                        )}
                      </Field>
                    );
                  }}
                </form.Field>

                <div className=" flex items-center">
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => field.removeValue(index)}
                    disabled={field.state.value.length === 1}
                    className={"rounded-full p-1.5"}
                  >
                    <X />
                  </Button>
                </div>
              </div>
            ))}
            <div className="flex justify-center">
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  field.pushValue({
                    account_id: "",
                    category_id: "",
                    amount: "0",
                  })
                }
              >
                <Plus /> Add Transaction
              </Button>
            </div>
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
