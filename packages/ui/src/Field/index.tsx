import { cloneElement, isValidElement, useId, type ComponentProps, type ReactElement, type ReactNode } from 'react';

const FIELD = 'flex min-w-0 flex-1 flex-col gap-1';
const NOTE = 'text-xs text-fg-subtle';
const CONTROL =
  'rounded-sm border border-line-strong bg-surface text-fg transition-colors duration-fast ease-standard hover:border-fg-subtle focus-visible:border-transparent focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus aria-invalid:border-danger-fg [&[type=color]]:p-1';
// One size per control, never two competing heights or font sizes on one element
const SIZE = {
  md: 'h-8 px-2.5 font-text text-sm',
  title: 'h-12 px-3 font-display text-xl font-semibold',
};

interface FieldProps {
  label: string;
  hint?: string;
  /** Shown under the control; marks it invalid for assistive tech */
  error?: string;
  /** A small control beside the label, such as Write with AI. It sits outside the label so the label still names one control. */
  action?: ReactNode;
  children: ReactNode;
}

export function Field({ label, hint, error, action, children }: FieldProps) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  const control = isValidElement(children)
    ? cloneElement(children as ReactElement<Record<string, unknown>>, {
        'aria-invalid': error ? true : undefined,
        'aria-describedby': describedBy,
        ...(action ? { id: `${id}-control` } : {}),
      })
    : children;
  const notes = (
    <>
      {hint && (
        <span id={`${id}-hint`} className={NOTE}>
          {hint}
        </span>
      )}
      {error && (
        <span id={`${id}-error`} className="text-xs text-danger-fg">
          {error}
        </span>
      )}
    </>
  );

  if (action) {
    return (
      <div className={FIELD}>
        <div className="flex min-h-6 items-center justify-between gap-2">
          <label htmlFor={`${id}-control`} className={NOTE}>
            {label}
          </label>
          {action}
        </div>
        {control}
        {notes}
      </div>
    );
  }
  return (
    <label className={FIELD}>
      <span className={NOTE}>{label}</span>
      {control}
      {notes}
    </label>
  );
}

/**
 * A label for a control that is made of several parts (a photo picker with Change and Remove, say).
 * A <label> would name only the first button after it, so this is a labelled group instead.
 */
export function FieldGroup({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className={FIELD}>
      <span id={id} className={NOTE}>
        {label}
      </span>
      {children}
    </div>
  );
}

/** `variant="title"` is the one large field a form may lead with, such as a trip's name */
export const Input = ({ className = '', variant = 'md', ...p }: ComponentProps<'input'> & { variant?: keyof typeof SIZE }) => (
  <input className={`${CONTROL} ${SIZE[variant]} ${className}`} {...p} />
);
export const Textarea = ({ className = '', ...p }: ComponentProps<'textarea'>) => (
  <textarea className={`${CONTROL} resize-y px-3 py-2 font-text text-sm/normal ${className}`} {...p} />
);
export const Select = ({ className = '', ...p }: ComponentProps<'select'>) => <select className={`${CONTROL} ${SIZE.md} ${className}`} {...p} />;
