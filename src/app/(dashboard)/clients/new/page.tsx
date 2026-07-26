import Link from "next/link";
import { ClientForm } from "@/components/ClientForm";
import { createClientRecord } from "@/app/actions/clients";

export default function NewClientPage() {
  return (
    <div className="max-w-xl space-y-6">
      <div>
        <Link
          href="/clients"
          className="text-sm text-neutral-500 hover:underline dark:text-neutral-400"
        >
          ← Back to Clients
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
          New Client
        </h1>
      </div>
      <ClientForm action={createClientRecord} submitLabel="Create Client" />
    </div>
  );
}
