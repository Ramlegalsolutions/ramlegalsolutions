"use client";

import { useTransition } from "react";
import { toggleTaskRecord } from "@/app/actions/tasks";

export function TaskCheckbox({
  id,
  isDone,
  redirectTo,
}: {
  id: string;
  isDone: boolean;
  redirectTo?: string;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <input
      type="checkbox"
      defaultChecked={isDone}
      disabled={isPending}
      onChange={(e) => {
        const checked = e.target.checked;
        startTransition(() => {
          toggleTaskRecord(id, checked, redirectTo);
        });
      }}
      className="h-4 w-4 shrink-0 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-900 dark:border-neutral-600 dark:bg-neutral-800 dark:text-neutral-100 dark:focus:ring-neutral-100"
    />
  );
}
