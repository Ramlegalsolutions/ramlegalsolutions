import Link from "next/link";
import { signOut } from "@/app/actions/auth";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/clients", label: "Clients" },
  { href: "/matters", label: "Matters" },
  { href: "/tasks", label: "Tasks" },
];

export function Sidebar() {
  return (
    <aside className="flex h-full w-56 shrink-0 flex-col border-r border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
      <div className="px-5 py-6">
        <p className="text-sm font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
          RAM Legal Solutions
        </p>
        <p className="text-xs text-neutral-500 dark:text-neutral-400">
          Case Management
        </p>
      </div>
      <nav className="flex-1 space-y-1 px-3">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="block rounded-md px-3 py-2 text-sm font-medium text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <form action={signOut} className="px-3 pb-6">
        <button
          type="submit"
          className="w-full rounded-md px-3 py-2 text-left text-sm font-medium text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
        >
          Sign out
        </button>
      </form>
    </aside>
  );
}
