"use client";
import { Button } from "@/components/ui/button";
import { useForm } from "@tanstack/react-form";
import * as z from "zod";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { X, Plus } from "lucide-react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { DynamicInput } from "@/components/ui/custom/dynamicInput";

type CategoriesFormValues = {
  categories: {
    name: string;
    type: string;
  }[];
};

const categorySchema = z.object({
  name: z.string().min(1, "Category Name is required"),

  type: z.string().min(1, "Type is required"),
});

const categoryFormSchema = z.object({
  categories: z
    .array(categorySchema)
    .min(1, "At least one Category is required"),
});

export default function AddCategoriesForm() {
  const router = useRouter();
  const form = useForm({
    defaultValues: {
      categories: [
        {
          name: "",
          type: "",
        },
      ],
    } satisfies CategoriesFormValues,

    validators: {
      onSubmit: categoryFormSchema,
    },

    onSubmit: async ({ value }) => {
      const response = await fetch("/api/categories/add", {
        method: "POST",
        body: JSON.stringify(value),
      });

      const data = await response.json();
      if (data.success) {
        toast.success("Categories Successfully Added!");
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
      <form.Field name="categories" mode="array">
        {(field) => (
          <div className="space-y-4">
            {field.state.value.map((_, index) => (
              <div key={index} className="rounded-lg border p-4 flex gap-2">
                {/* Title */}
                <form.Field name={`categories[${index}].name`}>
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
                        />

                        {isInvalid && (
                          <FieldError errors={subField.state.meta.errors} />
                        )}
                      </Field>
                    );
                  }}
                </form.Field>

                {/* Description */}
                <form.Field name={`categories[${index}].type`}>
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
                            { label: "Income", value: "INCOME" },
                            { label: "Expense", value: "EXPENSE" },
                          ]}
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
                    name: "",
                    type: "",
                  })
                }
              >
                <Plus /> Add Category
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
