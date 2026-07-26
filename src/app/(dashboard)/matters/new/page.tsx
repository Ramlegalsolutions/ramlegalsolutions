import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { MatterForm } from "@/components/MatterForm";
import { createMatterRecord } from "@/app/actions/matters";

export const dynamic = "force-dynamic";

export default async function NewMatterPage({
  searchParams,
}: {
  searchParams: Promise<{ client_id?: string; error?: string }>;
}) {
  const { client_id, error } = await searchParams;
  const supabase = await createClient();
  const { data: clients } = await supabase
    .from("clients")
    .select("id, name")
    .order("name");

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <Link
          href="/matters"
          className="text-sm text-neutral-500 hover:underline dark:text-neutral-400"
        >
          ← Back to Matters
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
          New Matter
        </h1>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </div>
      )}

      <MatterForm
        action={createMatterRecord.bind(null, client_id ?? null)}
        clients={clients ?? []}
        defaultClientId={client_id}
        submitLabel="Create Matter"
      />
    </div>
  );
}
