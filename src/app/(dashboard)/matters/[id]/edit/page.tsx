import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { MatterForm } from "@/components/MatterForm";
import { updateMatterRecord } from "@/app/actions/matters";
import type { Matter } from "@/types";

export const dynamic = "force-dynamic";

export default async function EditMatterPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const supabase = await createClient();

  const [{ data: matter }, { data: clients }] = await Promise.all([
    supabase.from("matters").select("*").eq("id", id).single(),
    supabase.from("clients").select("id, name").order("name"),
  ]);

  if (!matter) notFound();

  const typedMatter = matter as Matter;

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <Link
          href={`/matters/${typedMatter.id}`}
          className="text-sm text-neutral-500 hover:underline dark:text-neutral-400"
        >
          ← Back to {typedMatter.title}
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
          Edit Matter
        </h1>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </div>
      )}

      <MatterForm
        action={updateMatterRecord.bind(null, typedMatter.id)}
        matter={typedMatter}
        clients={clients ?? []}
        submitLabel="Save Changes"
      />
    </div>
  );
}
