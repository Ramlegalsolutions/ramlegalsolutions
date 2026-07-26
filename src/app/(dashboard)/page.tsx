import Link from "next/link";
import { endOfWeek, format, isBefore, startOfDay } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import { TaskCheckbox } from "@/components/TaskCheckbox";
import { createTaskRecord } from "@/app/actions/tasks";
import type { MatterWithClient, TaskWithMatter } from "@/types";

export const dynamic = "force-dynamic";

function fmt(date: Date) {
  return format(date, "yyyy-MM-dd");
}

export default async function DashboardPage() {
  const supabase = await createClient();

  const today = startOfDay(new Date());
  const weekEnd = endOfWeek(today, { weekStartsOn: 1 });
  const hearingWindowEnd = new Date(today);
  hearingWindowEnd.setDate(hearingWindowEnd.getDate() + 14);

  const [tasksRes, mattersRes, mattersForSelectRes] = await Promise.all([
    supabase
      .from("tasks")
      .select("id, title, due_date, is_done, priority, matter_id, matters(id, title, client_id)")
      .eq("is_done", false)
      .lte("due_date", fmt(weekEnd))
      .order("due_date", { ascending: true, nullsFirst: false }),
    supabase
      .from("matters")
      .select("id, title, case_reference, court, next_hearing_date, status, client_id, clients(id, name)")
      .not("next_hearing_date", "is", null)
      .gte("next_hearing_date", fmt(today))
      .lte("next_hearing_date", fmt(hearingWindowEnd))
      .order("next_hearing_date", { ascending: true }),
    supabase.from("matters").select("id, title").order("title"),
  ]);

  const tasks = (tasksRes.data ?? []) as unknown as TaskWithMatter[];
  const hearings = (mattersRes.data ?? []) as unknown as MatterWithClient[];
  const matterOptions = mattersForSelectRes.data ?? [];

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
          {format(today, "EEEE, d MMMM yyyy")}
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/clients/new"
          className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-700 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-300"
        >
          + New Client
        </Link>
        <Link
          href="/matters/new"
          className="rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
        >
          + New Matter
        </Link>
      </div>

      <section>
        <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
          This Week&apos;s Tasks
        </h2>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Overdue and due through {format(weekEnd, "d MMM")}
        </p>

        <form
          action={createTaskRecord}
          className="mt-4 flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-neutral-300 p-3 dark:border-neutral-700"
        >
          <input type="hidden" name="redirect_to" value="/" />
          <input
            name="title"
            required
            placeholder="Quick add a task..."
            className="min-w-[180px] flex-1 rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm text-neutral-900 focus:border-neutral-500 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
          />
          <select
            name="matter_id"
            className="rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-sm text-neutral-900 focus:border-neutral-500 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
          >
            <option value="">No matter</option>
            {matterOptions.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </select>
          <input
            type="date"
            name="due_date"
            defaultValue={fmt(today)}
            className="rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-sm text-neutral-900 focus:border-neutral-500 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
          />
          <select
            name="priority"
            defaultValue="medium"
            className="rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-sm text-neutral-900 focus:border-neutral-500 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <button
            type="submit"
            className="rounded-md bg-neutral-900 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-neutral-700 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-300"
          >
            Add
          </button>
        </form>

        <ul className="mt-4 divide-y divide-neutral-200 rounded-lg border border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
          {tasks.length === 0 && (
            <li className="px-4 py-6 text-center text-sm text-neutral-500 dark:text-neutral-400">
              No tasks due this week. You&apos;re all caught up.
            </li>
          )}
          {tasks.map((task) => {
            const overdue =
              task.due_date && isBefore(new Date(task.due_date), today);
            return (
              <li
                key={task.id}
                className="flex items-center gap-3 px-4 py-3 text-sm"
              >
                <TaskCheckbox id={task.id} isDone={task.is_done} redirectTo="/" />
                <div className="flex-1">
                  <p className="font-medium text-neutral-900 dark:text-neutral-100">
                    {task.title}
                  </p>
                  {task.matters && (
                    <Link
                      href={`/matters/${task.matters.id}`}
                      className="text-xs text-neutral-500 hover:underline dark:text-neutral-400"
                    >
                      {task.matters.title}
                    </Link>
                  )}
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    task.priority === "high"
                      ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                      : task.priority === "low"
                        ? "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
                        : "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                  }`}
                >
                  {task.priority}
                </span>
                {task.due_date && (
                  <span
                    className={`text-xs ${
                      overdue
                        ? "font-semibold text-red-600 dark:text-red-400"
                        : "text-neutral-500 dark:text-neutral-400"
                    }`}
                  >
                    {overdue ? "Overdue: " : ""}
                    {format(new Date(task.due_date), "d MMM")}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
          Upcoming Hearings
        </h2>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Next 14 days
        </p>

        <ul className="mt-4 divide-y divide-neutral-200 rounded-lg border border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
          {hearings.length === 0 && (
            <li className="px-4 py-6 text-center text-sm text-neutral-500 dark:text-neutral-400">
              No hearings scheduled in the next 14 days.
            </li>
          )}
          {hearings.map((matter) => (
            <li key={matter.id} className="flex items-center gap-3 px-4 py-3 text-sm">
              <div className="flex-1">
                <Link
                  href={`/matters/${matter.id}`}
                  className="font-medium text-neutral-900 hover:underline dark:text-neutral-100"
                >
                  {matter.title}
                </Link>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  {matter.clients?.name ?? "No client"} · {matter.court ?? "Court TBD"}
                </p>
              </div>
              <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                {matter.next_hearing_date &&
                  format(new Date(matter.next_hearing_date), "EEE, d MMM")}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
