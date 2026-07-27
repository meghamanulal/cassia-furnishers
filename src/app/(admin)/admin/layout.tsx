import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { logoutUser } from "@/actions/auth/logout";
import { Button } from "@/components/ui/button";
import { AdminNav } from "@/components/admin/admin-nav";
import { siteConfig } from "@/config/site";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) redirect("/login?callbackUrl=/admin/dashboard");
  if (session.user.role !== "admin") redirect("/");

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-60 shrink-0 flex-col border-r bg-muted/30 lg:flex">
        <div className="p-6">
          <Link href="/admin/dashboard" className="font-heading text-lg tracking-wide">
            {siteConfig.name}
          </Link>
          <p className="mt-1 text-xs tracking-widest text-muted-foreground uppercase">
            Admin
          </p>
        </div>

        <AdminNav />

        <div className="border-t p-4">
          <p className="truncate text-xs text-muted-foreground">
            {session.user.email}
          </p>
          <form action={logoutUser} className="mt-2">
            <Button type="submit" variant="ghost" size="sm" className="w-full">
              Sign Out
            </Button>
          </form>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b px-6 py-4 lg:hidden">
          <Link href="/admin/dashboard" className="font-heading text-lg">
            Admin
          </Link>
          <form action={logoutUser}>
            <Button type="submit" variant="ghost" size="sm">
              Sign Out
            </Button>
          </form>
        </header>

        <main className="flex-1 p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
