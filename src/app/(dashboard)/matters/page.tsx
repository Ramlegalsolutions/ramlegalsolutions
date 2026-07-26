import Link from "next/link";
import { format } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import type { MatterWithClient } from "@/types";

export const dynamic = "force-dynamic";

const statusStyles: Record<string, string> = {
  active: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  pending: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  on_hold: "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300",
  closed: "bg-neutral-200 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400",
};

export default async function MattersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("matters")
    .select("*, clients(id, name)")
    .order("created_at", { ascending: false });

  if (status) query = query.eq("status", status);

  const { data } = await query;
  const matters = (data ?? []) as unknown as MatterWithClient[];

  const filters = ["active", "pending", "on_hold", "closed"];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
            Matters
          </h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            {matters.length} total
          </p>
        </div>
        <Link
          href="/matters/new"
          className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-700 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-300"
        >
          + New Matter
        </Link>
      </div>

      <div className="flex flex-wrap gap-2 text-sm">
        <Link
          href="/matters"
          className={`rounded-full px-3 py-1 ${
            !status
              ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
              : "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
          }`}
        >
          All
        </Link>
        {filters.map((f) => (
          <Link
            key={f}
            href={`/matters?status=${f}`}
            className={`rounded-full px-3 py-1 capitalize ${
              status === f
                ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
                : "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
            }`}
          >
            {f.replace("_", " ")}
          </Link>
        ))}
      </div>

      <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
        {matters.length === 0 && (
          <li className="px-4 py-6 text-center text-sm text-neutral-500 dark:text-neutral-400">
            No matters found.
          </li>
        )}
        {matters.map((matter) => (
          <li key={matter.id}>
            <Link
              href={`/matters/${matter.id}`}
              className="flex items-center justify-between gap-4 px-4 py-3 text-sm transition hover:bg-neutral-50 dark:hover:bg-neutral-900"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-neutral-900 dark:text-neutral-100">
                  {matter.title}
                </p>
                <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                  {matter.clients?.name ?? "No client"} · {matter.court ?? "Court TBD"}
                </p>
              </div>
              {matter.next_hearing_date && (
                <span className="hidden shrink-0 text-xs text-neutral-500 dark:text-neutral-400 sm:block">
                  Next: {format(new Date(matter.next_hearing_date), "d MMM")}
                </span>
              )}
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
                  statusStyles[matter.status] ?? statusStyles.active
                }`}
              >
                {matter.status.replace("_", " ")}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
