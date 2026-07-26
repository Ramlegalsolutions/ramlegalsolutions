"use client";

export function DeleteButton({
  action,
  confirmText,
  label = "Delete",
  className,
}: {
  action: () => void;
  confirmText: string;
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => {
        if (window.confirm(confirmText)) action();
      }}
      className={
        className ??
        "rounded-md border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950"
      }
    >
      {label}
    </button>
  );
}
