import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { Client } from "@/types";

export const dynamic = "force-dynamic";

export default async function ClientsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("clients")
    .select("*")
    .order("name", { ascending: true });

  const clients = (data ?? []) as Client[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
            Clients
          </h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            {clients.length} total
          </p>
        </div>
        <Link
          href="/clients/new"
          className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-700 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-300"
        >
          + New Client
        </Link>
      </div>

      <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
        {clients.length === 0 && (
          <li className="px-4 py-6 text-center text-sm text-neutral-500 dark:text-neutral-400">
            No clients yet.{" "}
            <Link href="/clients/new" className="underline">
              Add your first client
            </Link>
            .
          </li>
        )}
        {clients.map((client) => (
          <li key={client.id}>
            <Link
              href={`/clients/${client.id}`}
              className="flex items-center justify-between px-4 py-3 text-sm transition hover:bg-neutral-50 dark:hover:bg-neutral-900"
            >
              <div>
                <p className="font-medium text-neutral-900 dark:text-neutral-100">
                  {client.name}
                </p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  {client.phone ?? client.email ?? "No contact info"}
                </p>
              </div>
              <span className="text-xs text-neutral-400">View →</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
