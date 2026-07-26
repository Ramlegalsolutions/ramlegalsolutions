import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import { DeleteButton } from "@/components/DeleteButton";
import { TaskCheckbox } from "@/components/TaskCheckbox";
import { deleteMatterRecord } from "@/app/actions/matters";
import { createTaskRecord, deleteTaskRecord } from "@/app/actions/tasks";
import type { MatterWithClient, Task } from "@/types";

export const dynamic = "force-dynamic";

const statusStyles: Record<string, string> = {
  active: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  pending: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  on_hold: "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300",
  closed: "bg-neutral-200 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400",
};

export default async function MatterDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const supabase = await createClient();

  const [{ data: matter }, { data: tasks }] = await Promise.all([
    supabase.from("matters").select("*, clients(id, name)").eq("id", id).single(),
    supabase
      .from("tasks")
      .select("*")
      .eq("matter_id", id)
      .order("is_done", { ascending: true })
      .order("due_date", { ascending: true, nullsFirst: false }),
  ]);

  if (!matter) notFound();

  const typedMatter = matter as unknown as MatterWithClient;
  const typedTasks = (tasks ?? []) as Task[];
  const redirectTo = `/matters/${typedMatter.id}`;

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/matters"
          className="text-sm text-neutral-500 hover:underline dark:text-neutral-400"
        >
          ← Back to Matters
        </Link>
        <div className="mt-2 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
              {typedMatter.title}
            </h1>
            {typedMatter.clients && (
              <Link
                href={`/clients/${typedMatter.clients.id}`}
                className="text-sm text-neutral-500 hover:underline dark:text-neutral-400"
              >
                {typedMatter.clients.name}
              </Link>
            )}
          </div>
          <div className="flex gap-2">
            <Link
              href={`/matters/${typedMatter.id}/edit`}
              className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              Edit
            </Link>
            <DeleteButton
              action={deleteMatterRecord.bind(null, typedMatter.id)}
              confirmText={`Delete matter "${typedMatter.title}"? This cannot be undone.`}
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </div>
      )}

      <section className="rounded-lg border border-neutral-200 p-5 dark:border-neutral-800">
        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase text-neutral-500 dark:text-neutral-400">
              Status
            </dt>
            <dd className="mt-1">
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
                  statusStyles[typedMatter.status] ?? statusStyles.active
                }`}
              >
                {typedMatter.status.replace("_", " ")}
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase text-neutral-500 dark:text-neutral-400">
              Matter Type
            </dt>
            <dd className="text-sm capitalize text-neutral-900 dark:text-neutral-100">
              {typedMatter.matter_type.replace("_", " ")}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase text-neutral-500 dark:text-neutral-400">
              Case Reference
            </dt>
            <dd className="text-sm text-neutral-900 dark:text-neutral-100">
              {typedMatter.case_reference ?? "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase text-neutral-500 dark:text-neutral-400">
              Court
            </dt>
            <dd className="text-sm text-neutral-900 dark:text-neutral-100">
              {typedMatter.court ?? "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase text-neutral-500 dark:text-neutral-400">
              Next Hearing
            </dt>
            <dd className="text-sm text-neutral-900 dark:text-neutral-100">
              {typedMatter.next_hearing_date
                ? format(new Date(typedMatter.next_hearing_date), "d MMM yyyy")
                : "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase text-neutral-500 dark:text-neutral-400">
              Drive Folder
            </dt>
            <dd className="text-sm text-neutral-900 dark:text-neutral-100">
              {typedMatter.drive_folder_link ? (
                <a
                  href={typedMatter.drive_folder_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline dark:text-blue-400"
                >
                  Open folder →
                </a>
              ) : (
                "—"
              )}
            </dd>
          </div>
          {typedMatter.notes && (
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium uppercase text-neutral-500 dark:text-neutral-400">
                Notes
              </dt>
              <dd className="whitespace-pre-wrap text-sm text-neutral-900 dark:text-neutral-100">
                {typedMatter.notes}
              </dd>
            </div>
          )}
        </dl>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
          Tasks
        </h2>

        <form
          action={createTaskRecord}
          className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-neutral-300 p-3 dark:border-neutral-700"
        >
          <input type="hidden" name="matter_id" value={typedMatter.id} />
          <input type="hidden" name="redirect_to" value={redirectTo} />
          <input
            name="title"
            required
            placeholder="Add a task for this matter..."
            className="min-w-[180px] flex-1 rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm text-neutral-900 focus:border-neutral-500 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
          />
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

        <ul className="mt-4 divide-y divide-neutral-200 rounded-lg border border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
          {typedTasks.length === 0 && (
            <li className="px-4 py-6 text-center text-sm text-neutral-500 dark:text-neutral-400">
              No tasks for this matter yet.
            </li>
          )}
          {typedTasks.map((task) => (
            <li key={task.id} className="flex items-center gap-3 px-4 py-3 text-sm">
              <TaskCheckbox id={task.id} isDone={task.is_done} redirectTo={redirectTo} />
              <span
                className={`flex-1 ${
                  task.is_done
                    ? "text-neutral-400 line-through dark:text-neutral-500"
                    : "text-neutral-900 dark:text-neutral-100"
                }`}
              >
                {task.title}
              </span>
              {task.due_date && (
                <span className="text-xs text-neutral-500 dark:text-neutral-400">
                  {format(new Date(task.due_date), "d MMM")}
                </span>
              )}
              <DeleteButton
                action={deleteTaskRecord.bind(null, task.id, redirectTo)}
                confirmText="Delete this task?"
                label="Remove"
                className="text-xs text-neutral-400 hover:text-red-600 dark:hover:text-red-400"
              />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
