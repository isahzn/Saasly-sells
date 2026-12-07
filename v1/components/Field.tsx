import type {
  InputHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  hint?: string;
};

export function Field({ id, label, hint, ...props }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="label block">
        {label}
      </label>
      <input id={id} className="field mt-2" {...props} />
      {hint ? <p className="mt-2 text-xs leading-5 text-faint">{hint}</p> : null}
    </div>
  );
}

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  id: string;
  label: string;
  hint?: string;
};

export function TextAreaField({
  id,
  label,
  hint,
  ...props
}: TextAreaProps) {
  return (
    <div>
      <label htmlFor={id} className="label block">
        {label}
      </label>
      <textarea id={id} className="field mt-2" {...props} />
      {hint ? <p className="mt-2 text-xs leading-5 text-faint">{hint}</p> : null}
    </div>
  );
}
