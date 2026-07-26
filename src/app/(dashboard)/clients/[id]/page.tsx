import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import { DeleteButton } from "@/components/DeleteButton";
import { deleteClientRecord } from "@/app/actions/clients";
import type { Client, Matter } from "@/types";

export const dynamic = "force-dynamic";

export default async function ClientDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const supabase = await createClient();

  const [{ data: client }, { data: matters }] = await Promise.all([
    supabase.from("clients").select("*").eq("id", id).single(),
    supabase
      .from("matters")
      .select("*")
      .eq("client_id", id)
      .order("created_at", { ascending: false }),
  ]);

  if (!client) notFound();

  const typedClient = client as Client;
  const typedMatters = (matters ?? []) as Matter[];

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/clients"
          className="text-sm text-neutral-500 hover:underline dark:text-neutral-400"
        >
          ← Back to Clients
        </Link>
        <div className="mt-2 flex items-start justify-between gap-4">
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
            {typedClient.name}
          </h1>
          <div className="flex gap-2">
            <Link
              href={`/clients/${typedClient.id}/edit`}
              className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              Edit
            </Link>
            <DeleteButton
              action={deleteClientRecord.bind(null, typedClient.id)}
              confirmText={`Delete ${typedClient.name}? This cannot be undone.`}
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
              Phone
            </dt>
            <dd className="text-sm text-neutral-900 dark:text-neutral-100">
              {typedClient.phone ?? "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase text-neutral-500 dark:text-neutral-400">
              Email
            </dt>
            <dd className="text-sm text-neutral-900 dark:text-neutral-100">
              {typedClient.email ?? "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase text-neutral-500 dark:text-neutral-400">
              Address
            </dt>
            <dd className="text-sm text-neutral-900 dark:text-neutral-100">
              {typedClient.address ?? "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase text-neutral-500 dark:text-neutral-400">
              Referral Source
            </dt>
            <dd className="text-sm text-neutral-900 dark:text-neutral-100">
              {typedClient.referral_source ?? "—"}
            </dd>
          </div>
          {typedClient.notes && (
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium uppercase text-neutral-500 dark:text-neutral-400">
                Notes
              </dt>
              <dd className="whitespace-pre-wrap text-sm text-neutral-900 dark:text-neutral-100">
                {typedClient.notes}
              </dd>
            </div>
          )}
          <div>
            <dt className="text-xs font-medium uppercase text-neutral-500 dark:text-neutral-400">
              Client Since
            </dt>
            <dd className="text-sm text-neutral-900 dark:text-neutral-100">
              {format(new Date(typedClient.created_at), "d MMM yyyy")}
            </dd>
          </div>
        </dl>
      </section>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
            Matters
          </h2>
          <Link
            href={`/matters/new?client_id=${typedClient.id}`}
            className="text-sm font-medium text-neutral-700 hover:underline dark:text-neutral-300"
          >
            + New Matter
          </Link>
        </div>

        <ul className="mt-3 divide-y divide-neutral-200 rounded-lg border border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
          {typedMatters.length === 0 && (
            <li className="px-4 py-6 text-center text-sm text-neutral-500 dark:text-neutral-400">
              No matters for this client yet.
            </li>
          )}
          {typedMatters.map((matter) => (
            <li key={matter.id}>
              <Link
                href={`/matters/${matter.id}`}
                className="flex items-center justify-between px-4 py-3 text-sm transition hover:bg-neutral-50 dark:hover:bg-neutral-900"
              >
                <div>
                  <p className="font-medium text-neutral-900 dark:text-neutral-100">
                    {matter.title}
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {matter.status} · {matter.court ?? "Court TBD"}
                  </p>
                </div>
                <span className="text-xs text-neutral-400">View →</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
