import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ClientForm } from "@/components/ClientForm";
import { updateClientRecord } from "@/app/actions/clients";
import type { Client } from "@/types";

export const dynamic = "force-dynamic";

export default async function EditClientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: client } = await supabase
    .from("clients")
    .select("*")
    .eq("id", id)
    .single();

  if (!client) notFound();

  const typedClient = client as Client;

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <Link
          href={`/clients/${typedClient.id}`}
          className="text-sm text-neutral-500 hover:underline dark:text-neutral-400"
        >
          ← Back to {typedClient.name}
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
          Edit Client
        </h1>
      </div>
      <ClientForm
        action={updateClientRecord.bind(null, typedClient.id)}
        client={typedClient}
        submitLabel="Save Changes"
      />
    </div>
  );
}
