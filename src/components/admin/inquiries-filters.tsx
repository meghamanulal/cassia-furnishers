"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";

export function InquiriesFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    setSearch(searchParams.get("search") ?? "");
    setStatus(searchParams.get("status") ?? "");
  }, [searchParams]);

  function applyFilters(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    router.push(`/admin/inquiries?${params.toString()}`);
  }

  return (
    <form onSubmit={applyFilters} className="flex flex-wrap items-end gap-3">
      <div className="min-w-[200px] flex-1">
        <Input
          name="search"
          placeholder="Search by name, email, subject, or message…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <select
        name="status"
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        className="flex h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm"
      >
        <option value="">All statuses</option>
        <option value="new">New</option>
        <option value="contacted">Contacted</option>
        <option value="closed">Closed</option>
      </select>
      <Button type="submit" variant="outline" size="sm">
        <Search className="size-4" />
        Filter
      </Button>
    </form>
  );
}
