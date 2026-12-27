"use client";
import { Button } from "@/components/ui/button";
import { useForm } from "@tanstack/react-form";
import * as z from "zod";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { X, Undo, Edit } from "lucide-react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { DynamicInput } from "@/components/ui/custom/dynamicInput";

type CategoryFormValues = {
  categories: {
    id: string;
    name: string;
    type: string;
    action: string;
  }[];
};

interface Category {
  id: string;
  name: string;
  type: string;
  action: string;
}

const categorySchema = z.object({
  id: z.string(),
  action: z.string(),
  name: z.string().min(1, "Category Name is required"),

  type: z.string().min(1, "Type is required"),
});

const categoryFormSchema = z.object({
  categories: z
    .array(categorySchema)
    .min(1, "At least one Category is required"),
});

export default function EditRemoveCategoriesForm({
  categoriesData,
}: {
  categoriesData: Category[];
}) {
  const router = useRouter();

  const form = useForm({
    defaultValues: {
      categories: categoriesData,
    } satisfies CategoryFormValues,

    validators: {
      onSubmit: categoryFormSchema,
    },

    onSubmit: async ({ value }) => {
      const response = await fetch("/api/categories/edit-remove", {
        method: "POST",
        body: JSON.stringify(value),
      });

      const data = await response.json();
      if (data.success) {
        toast.success("Categories Successfully Edited/Removed!");
        router.refresh();
        form.reset({ categories: categoriesData });
      }
      if (data.error) {
        toast.error(data.error);
      }
    },
  });

  const handleEdit = (index: number) => {
    const category = categoriesData[index];

    const currentAction = form.getFieldValue(`categories[${index}].action`);

    if (currentAction === "update") {
      // Reset only this account's fields
      form.setFieldValue(`categories[${index}].name`, category.name);
      form.setFieldValue(`categories[${index}].type`, category.type);

      // Reset action
      form.setFieldValue(`categories[${index}].action`, "none");
    } else {
      form.setFieldValue(`categories[${index}].action`, "update");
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
      <form.Field name="categories" mode="array">
        {(field) => (
          <div className="space-y-4">
            {field.state.value.map((_, index) => (
              <form.Subscribe
                key={index}
                selector={(state) => state.values.categories[index]?.action}
              >
                {(action) => (
                  <div
                    className={`transition-colors duration-100 ease-in-out rounded-lg border p-4 flex gap-2 ${action === "delete" ? "bg-neutral-50" : ""}`}
                  >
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
                              disabled={action !== "update"}
                            />

                            {isInvalid && (
                              <FieldError errors={subField.state.meta.errors} />
                            )}
                          </Field>
                        );
                      }}
                    </form.Field>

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
                              disabled={action !== "update"}
                            />

                            {isInvalid && (
                              <FieldError errors={subField.state.meta.errors} />
                            )}
                          </Field>
                        );
                      }}
                    </form.Field>

                    <form.Field name={`categories[${index}].action`}>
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
