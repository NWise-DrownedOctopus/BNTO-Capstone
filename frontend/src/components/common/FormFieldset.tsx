import { useId, type FieldsetHTMLAttributes, type ReactNode } from "react";

type FormFieldsetProps = Omit<
  FieldsetHTMLAttributes<HTMLFieldSetElement>,
  "children" | "title"
> & {
  title: string;
  description?: string;
  children: ReactNode;
};

export default function FormFieldset({
  title,
  description,
  children,
  className = "",
  "aria-describedby": ariaDescribedBy,
  ...fieldsetProps
}: FormFieldsetProps) {
  const descriptionId = useId();

  const describedBy = [
    ariaDescribedBy,
    description ? descriptionId : undefined,
  ]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <fieldset
      {...fieldsetProps}
      aria-describedby={describedBy}
      className={`min-w-0 space-y-5 ${className}`}
    >
      <legend className="text-lg font-semibold text-slate-900">
        {title}
      </legend>

      {description && (
        <p
          id={descriptionId}
          className="text-sm leading-5 text-slate-600"
        >
          {description}
        </p>
      )}

      {children}
    </fieldset>
  );
}