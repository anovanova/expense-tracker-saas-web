import * as React from "react";
import { Eye, EyeOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
} from "@/components/ui/select";

import { cn } from "@/lib/utils";

// Shared select option
export interface SelectOption {
  label: string;
  value: string;
}

// Input props
type TextInputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type"
> & {
  type: "text";
};

// Amount props
type AmountInputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type"
> & {
  type: "amount";
};

// Password props
type PasswordInputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type"
> & {
  type: "password";
};

// Select props
type SelectInputProps = Omit<
  React.ComponentProps<typeof Select>,
  "children"
> & {
  type: "select";
  options: SelectOption[];
  placeholder?: string;
  className?: string;
};

// Combined props
export type DynamicInputProps =
  | TextInputProps
  | AmountInputProps
  | PasswordInputProps
  | SelectInputProps;

const DynamicInput = React.forwardRef<HTMLInputElement, DynamicInputProps>(
  (props, ref) => {
    const [showPassword, setShowPassword] = React.useState(false);

    if (props.type === "select") {
      const { options, placeholder, className, ...selectProps } = props;

      return (
        <Select {...selectProps} items={options}>
          <SelectTrigger className={cn("w-full", className)}>
            <SelectValue placeholder={placeholder ?? "Select an option"} />
          </SelectTrigger>

          <SelectContent>
            <SelectGroup>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      );
    }

    if (props.type === "password") {
      const { className, ...inputProps } = props;

      return (
        <div className="relative w-full">
          <Input
            {...inputProps}
            type={showPassword ? "text" : "password"}
            className={cn("pr-10", className)}
            ref={ref}
          />

          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
            onClick={() => setShowPassword((prev) => !prev)}
            disabled={props.disabled}
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4 text-muted-foreground" />
            ) : (
              <Eye className="h-4 w-4 text-muted-foreground" />
            )}

            <span className="sr-only">
              {showPassword ? "Hide password" : "Show password"}
            </span>
          </Button>
        </div>
      );
    }

    if (props.type === "amount") {
      const { className, ...inputProps } = props;

      const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { onChange } = props;
        // 1. Strip anything that isn't a digit or dot
        const cleaned = e.target.value.replace(/[^0-9.]/g, "");

        e.target.value = cleanDecimalInput(cleaned)!;

        return onChange?.(e);
      };

      const cleanDecimalInput = (input: string) => {
        const parts = input.split(".");
        if (parts.length > 2) {
          return `${parts[0]}.${parts.slice(1).join("")}`;
        }

        // 3. Optional: enforce max decimal places
        if (parts[1]?.length > 2) {
          return `${parts[0]}.${parts[1].slice(0, 2)}`;
        }

        return input;
      };

      return (
        <Input
          {...inputProps}
          type="text"
          className={className}
          ref={ref}
          inputMode="decimal"
          onChange={handleChange}
        />
      );
    }

    const { className, ...inputProps } = props;

    return (
      <Input {...inputProps} type="text" className={className} ref={ref} />
    );
  },
);

DynamicInput.displayName = "DynamicInput";

export { DynamicInput };
