import * as React from "react"
import { cn } from "cn"

import { Label } from "@/components/ui/label"

const inputClassName =
  "h-[52px] w-full min-w-0 rounded-[var(--radius-8)] border border-border-default bg-background-primary px-3 py-[13px] text-body font-medium text-text-primary shadow-none transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-body placeholder:font-normal placeholder:text-text-disabled hover:border-primary focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger aria-invalid:ring-1 aria-invalid:ring-danger dark:bg-background-primary"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(inputClassName, className)}
      {...props}
    />
  )
}

type InputFieldProps = React.ComponentProps<"input"> & {
  label: React.ReactNode
  requiredMark?: boolean
  endAdornment?: React.ReactNode
  fieldClassName?: string
}

const floatingLabelClassName =
  "pointer-events-none absolute start-3 z-10 origin-start transition-all duration-200 ease-out"

const inputRestingLabelClassName =
  "top-1/2 -translate-y-1/2 bg-transparent px-0 text-body font-normal"

const inputFloatedLabelClassName =
  "peer-focus:-top-2.5 peer-focus:translate-y-0 peer-focus:bg-background-primary peer-focus:px-1.5 peer-focus:text-caption peer-focus:font-medium peer-[:not(:placeholder-shown)]:-top-2.5 peer-[:not(:placeholder-shown)]:translate-y-0 peer-[:not(:placeholder-shown)]:bg-background-primary peer-[:not(:placeholder-shown)]:px-1.5 peer-[:not(:placeholder-shown)]:text-caption peer-[:not(:placeholder-shown)]:font-medium peer-autofill:-top-2.5 peer-autofill:translate-y-0 peer-autofill:bg-background-primary peer-autofill:px-1.5 peer-autofill:text-caption peer-autofill:font-medium"

function InputField({
  id,
  label,
  required,
  requiredMark = false,
  className,
  fieldClassName,
  endAdornment,
  ...props
}: InputFieldProps) {
  const invalid = props["aria-invalid"] === true || props["aria-invalid"] === "true"

  return (
    <div className={cn("relative", fieldClassName)} data-slot="input-field">
      <Input
        {...props}
        id={id}
        required={required}
        placeholder=" "
        className={cn(
          "peer placeholder:text-transparent",
          endAdornment ? "pe-11" : undefined,
          className,
        )}
      />
      {endAdornment ? (
        <div className="absolute inset-e-3 top-1/2 z-10 -translate-y-1/2">
          {endAdornment}
        </div>
      ) : null}
      <Label
        htmlFor={id}
        className={cn(
          floatingLabelClassName,
          inputRestingLabelClassName,
          inputFloatedLabelClassName,
          invalid
            ? "text-danger peer-focus:text-danger peer-not-placeholder-shown:text-danger peer-autofill:text-danger"
            : "text-text-disabled peer-focus:text-text-secondary peer-not-placeholder-shown:text-text-secondary peer-autofill:text-text-secondary",
        )}
      >
        <span>
          {label}
          {requiredMark ? (
            <span className="ms-0.5 text-danger" aria-hidden="true">
              *
            </span>
          ) : null}
        </span>
      </Label>
    </div>
  )
}

export { Input, InputField, inputClassName }
