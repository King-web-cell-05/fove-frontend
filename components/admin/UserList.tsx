"use client";

import { useCallback, useState, type FormEvent } from "react";
import { Search } from "lucide-react";
import AppShell from "@/components/dashboard/AppShell";
import { ErrorNotice, Loading } from "@/components/dashboard/Notices";
import { inputClass } from "@/components/reports/fields";
import {
  getUserCounts,
  getUsers,
  setSuspended,
  type UserCounts,
  type UserFilter,
  type UserSummary,
} from "@/lib/admin";
import { formatDate } from "@/lib/reports";
import { useLoad } from "@/lib/useLoad";
import AdminNav from "./AdminNav";

const FILTERS: { value: UserFilter; label: string; count: keyof UserCounts }[] = [
  { value: "all", label: "Everyone", count: "total" },
  { value: "verified", label: "Verified", count: "verified" },
  { value: "unverified", label: "Unverified", count: "unverified" },
];

export default function UserList() {
  const [filter, setFilter] = useState<UserFilter>("all");
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const { data: counts } = useLoad(getUserCounts);

  function onSearch(event: FormEvent) {
    event.preventDefault();
    setSearch(text.trim());
  }

  return (
    <AppShell>
      <AdminNav />
      <h1 className="text-[clamp(1.9rem,3.6vw,2.7rem)]">Users</h1>
      <p className="mt-3 max-w-[620px] text-body">
        Everyone with an account. Verified means they entered the code sent to their
        email. Unverified accounts can&apos;t sign in.
      </p>

      <div
        role="group"
        aria-label="Show"
        className="mt-8 grid grid-cols-3 gap-1 rounded-xl bg-mist p-1"
      >
        {FILTERS.map(({ value, label, count }) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
            className="min-h-11 rounded-lg px-1 text-[14px] font-semibold text-body aria-pressed:bg-white aria-pressed:text-brand aria-pressed:shadow-[0_1px_4px_rgb(11_42_29/14%)]"
          >
            {label}
            {counts && <span className="ml-1.5 text-muted">{counts[count]}</span>}
          </button>
        ))}
      </div>

      <form role="search" onSubmit={onSearch} className="mt-4 flex gap-2">
        <input
          type="search"
          aria-label="Name or email"
          placeholder="Name or email"
          maxLength={100}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            // Clearing the box shows everyone again
            if (!event.target.value) setSearch("");
          }}
          className={inputClass()}
        />
        <button type="submit" className="btn btn-secondary shrink-0 px-4">
          <Search size={16} aria-hidden="true" />
          Search
        </button>
      </form>

      <Users key={`${filter} ${search}`} filter={filter} search={search} />
    </AppShell>
  );
}

function Users({ filter, search }: { filter: UserFilter; search: string }) {
  const [page, setPage] = useState(1);
  const load = useCallback(() => getUsers(filter, search, page), [filter, search, page]);
  const { data, error, retry } = useLoad(load);
  const pageCount = data ? Math.ceil(data.totalCount / data.pageSize) : 0;

  if (error) {
    return (
      <div className="mt-8">
        <ErrorNotice message={error.message} onRetry={error.status === 403 ? undefined : retry} />
      </div>
    );
  }
  if (!data) {
    return (
      <div className="mt-8">
        <Loading label="Loading users…" />
      </div>
    );
  }
  if (data.totalCount === 0) {
    return (
      <p className="mt-8 break-words border-y border-line py-10 text-body">
        {search
          ? `No ${filter === "all" ? "" : `${filter} `}account matches “${search}”.`
          : filter === "unverified"
            ? "No one is waiting to verify their email."
            : "No accounts yet."}
      </p>
    );
  }

  return (
    <>
      <ul className="mt-6 border-t border-line">
        {data.items.map((user) => (
          <UserRow key={user.id} user={user} onChanged={retry} />
        ))}
      </ul>

      {pageCount > 1 && (
        <nav aria-label="Pages" className="mt-6 flex items-center gap-4">
          <button
            type="button"
            className="btn btn-secondary min-h-10 px-4"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>
          <span className="text-[14px] text-muted">
            Page {data.page} of {pageCount}
          </span>
          <button
            type="button"
            className="btn btn-secondary min-h-10 px-4"
            disabled={page >= pageCount}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </nav>
      )}
    </>
  );
}

function UserRow({ user, onChanged }: { user: UserSummary; onChanged: () => void }) {
  const [asking, setAsking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function save(suspended: boolean) {
    setSaving(true);
    setProblem(null);
    const res = await setSuspended(user.id, suspended);
    setSaving(false);

    if (res.ok) {
      setAsking(false);
      onChanged();
    } else {
      setProblem(res.message);
    }
  }

  const action = "min-h-10 text-[14px] font-semibold underline underline-offset-4";

  return (
    <li className="border-b border-line py-4">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2">
        <div className="min-w-0 flex-1 basis-[260px]">
          <p className="break-words font-semibold">
            {user.fullName}
            {user.isAdmin && (
              <span className="ml-2 rounded-md bg-brand px-2 py-0.5 text-[12px] font-semibold text-white">
                Admin
              </span>
            )}
          </p>
          <p className="mt-0.5 break-all text-[14px] text-body">{user.email}</p>
          <p className="mt-0.5 text-[14px] text-muted">
            Joined {formatDate(user.createdAt)} ·{" "}
            {user.reportCount === 1 ? "1 report" : `${user.reportCount} reports`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 text-[14px] font-semibold">
          {user.isSuspended && <Badge dot="bg-danger" label="Suspended" />}
          <Badge
            dot={user.isVerified ? "bg-success" : "bg-warning"}
            label={user.isVerified ? "Verified" : "Unverified"}
          />
          {user.isSuspended ? (
            <button
              type="button"
              disabled={saving}
              onClick={() => save(false)}
              aria-label={`Restore ${user.fullName}`}
              className={`${action} text-brand`}
            >
              {saving ? "Restoring…" : "Restore"}
            </button>
          ) : (
            !user.isAdmin &&
            !asking && (
              <button
                type="button"
                onClick={() => setAsking(true)}
                aria-label={`Suspend ${user.fullName}`}
                className={`${action} text-[#b23d2e]`}
              >
                Suspend
              </button>
            )
          )}
        </div>
      </div>

      {asking && (
        <div
          role="group"
          aria-label={`Suspend ${user.fullName}?`}
          className="mt-4 rounded-xl border border-line bg-white p-4"
        >
          <p className="break-words font-semibold">Suspend {user.fullName}?</p>
          <p className="mt-1 text-[14px] text-body">
            They are signed out within a minute and can&apos;t sign in until you restore
            them. Their reports stay.
          </p>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              autoFocus
              disabled={saving}
              onClick={() => {
                setAsking(false);
                setProblem(null);
              }}
              className="btn btn-secondary min-h-10 px-4"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => save(true)}
              className="btn min-h-10 border-[#b23d2e] bg-[#b23d2e] px-4 text-white hover:bg-[#963226]"
            >
              {saving ? "Suspending…" : "Suspend"}
            </button>
          </div>
        </div>
      )}
      {problem && (
        <p role="alert" className="mt-3 text-[14px] font-medium text-[#b23d2e]">
          {problem}
        </p>
      )}
    </li>
  );
}

function Badge({ dot, label }: { dot: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span aria-hidden="true" className={`h-2 w-2 rounded-full ${dot}`} />
      {label}
    </span>
  );
}
