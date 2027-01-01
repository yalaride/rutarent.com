import * as React from "react"
import { cn } from "cn"

import { Label } from "@/components/ui/label"

const textareaClassName =
  "flex field-sizing-content min-h-[149px] w-full resize-none rounded-[var(--radius-8)] border border-border-default bg-background-primary p-3 text-body font-medium text-text-primary shadow-none transition-colors outline-none placeholder:text-body placeholder:font-normal placeholder:text-text-disabled hover:border-primary focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger aria-invalid:ring-1 aria-invalid:ring-danger dark:bg-background-primary"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(textareaClassName, className)}
      {...props}
    />
  )
}

type TextareaFieldProps = React.ComponentProps<"textarea"> & {
  label: React.ReactNode
  fieldClassName?: string
}

function TextareaField({
  id,
  label,
  required,
  className,
  fieldClassName,
  ...props
}: TextareaFieldProps) {
  const invalid = props["aria-invalid"] === true || props["aria-invalid"] === "true"

  return (
    <div className={cn("relative", fieldClassName)} data-slot="textarea-field">
      <Textarea
        {...props}
        id={id}
        required={required}
        placeholder=" "
        className={cn("peer placeholder:text-transparent", className)}
      />
      <Label
        htmlFor={id}
        className={cn(
          "pointer-events-none absolute inset-s-3 top-3.5 z-10 origin-start bg-transparent px-0 text-body font-normal transition-all duration-200 ease-out",
          "peer-focus:-top-2.5 peer-focus:bg-background-primary peer-focus:px-1.5 peer-focus:text-caption peer-focus:font-medium",
          "peer-not-placeholder-shown:-top-2.5 peer-not-placeholder-shown:bg-background-primary peer-not-placeholder-shown:px-1.5 peer-not-placeholder-shown:text-caption peer-not-placeholder-shown:font-medium",
          "peer-autofill:-top-2.5 peer-autofill:bg-background-primary peer-autofill:px-1.5 peer-autofill:text-caption peer-autofill:font-medium",
          invalid
            ? "text-danger peer-focus:text-danger peer-not-placeholder-shown:text-danger peer-autofill:text-danger"
            : "text-text-disabled peer-focus:text-text-secondary peer-not-placeholder-shown:text-text-secondary peer-autofill:text-text-secondary",
        )}
      >
        {label}
      </Label>
    </div>
  )
}

export { Textarea, TextareaField, textareaClassName }
