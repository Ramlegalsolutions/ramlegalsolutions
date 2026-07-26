import Link from "next/link";
import { format, isBefore, startOfDay } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import { TaskCheckbox } from "@/components/TaskCheckbox";
import { DeleteButton } from "@/components/DeleteButton";
import { createTaskRecord, deleteTaskRecord } from "@/app/actions/tasks";
import type { TaskWithMatter } from "@/types";

export const dynamic = "force-dynamic";

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const { filter } = await searchParams;
  const showDone = filter === "done";
  const showAll = filter === "all";

  const supabase = await createClient();

  const [tasksRes, mattersRes] = await Promise.all([
    (() => {
      let q = supabase
        .from("tasks")
        .select("id, title, due_date, is_done, priority, matter_id, matters(id, title, client_id)")
        .order("is_done", { ascending: true })
        .order("due_date", { ascending: true, nullsFirst: false });
      if (!showAll) q = q.eq("is_done", showDone);
      return q;
    })(),
    supabase.from("matters").select("id, title").order("title"),
  ]);

  const tasks = (tasksRes.data ?? []) as unknown as TaskWithMatter[];
  const matterOptions = mattersRes.data ?? [];
  const today = startOfDay(new Date());

  const tabs = [
    { key: "open", label: "Open" },
    { key: "done", label: "Completed" },
    { key: "all", label: "All" },
  ];
  const activeTab = filter ?? "open";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
          Tasks
        </h1>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
          {tasks.length} shown
        </p>
      </div>

      <form
        action={createTaskRecord}
        className="flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-neutral-300 p-3 dark:border-neutral-700"
      >
        <input type="hidden" name="redirect_to" value="/tasks" />
        <input
          name="title"
          required
          placeholder="Add a new task..."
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

      <div className="flex gap-2 text-sm">
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            href={`/tasks?filter=${tab.key}`}
            className={`rounded-full px-3 py-1 ${
              activeTab === tab.key
                ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
                : "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
        {tasks.length === 0 && (
          <li className="px-4 py-6 text-center text-sm text-neutral-500 dark:text-neutral-400">
            No tasks here.
          </li>
        )}
        {tasks.map((task) => {
          const overdue =
            !task.is_done && task.due_date && isBefore(new Date(task.due_date), today);
          return (
            <li key={task.id} className="flex items-center gap-3 px-4 py-3 text-sm">
              <TaskCheckbox id={task.id} isDone={task.is_done} redirectTo="/tasks" />
              <div className="min-w-0 flex-1">
                <p
                  className={
                    task.is_done
                      ? "truncate text-neutral-400 line-through dark:text-neutral-500"
                      : "truncate font-medium text-neutral-900 dark:text-neutral-100"
                  }
                >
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
                className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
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
                  className={`shrink-0 text-xs ${
                    overdue
                      ? "font-semibold text-red-600 dark:text-red-400"
                      : "text-neutral-500 dark:text-neutral-400"
                  }`}
                >
                  {format(new Date(task.due_date), "d MMM")}
                </span>
              )}
              <DeleteButton
                action={deleteTaskRecord.bind(null, task.id, "/tasks")}
                confirmText="Delete this task?"
                label="Remove"
                className="shrink-0 text-xs text-neutral-400 hover:text-red-600 dark:hover:text-red-400"
              />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
