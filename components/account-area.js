"use client";

import Link from "next/link";
import { ArrowUpRight, LockKeyhole } from "lucide-react";
import { useAuth } from "@/components/auth-provider";

export function AccountArea({ path, children }) {
  const { user, loading, configured } = useAuth();
  if (loading) return <p className="workspace-status" role="status">Checking your account…</p>;
  if (!configured)
    return <p className="workspace-status" role="status">Account services are temporarily unavailable.</p>;
  if (!user) {
    const isJournal = path === "/journal";
    const next = encodeURIComponent(path);
    return (
      <div className="workspace-gate">
        <span className="workspace-icon"><LockKeyhole size={24} aria-hidden="true" /></span>
        <div>
          <h2>{isJournal ? "Open your journal" : "Open your saved items"}</h2>
          <p>{isJournal ? "Sign in to write observations and revisit your entries." : "Sign in to see the launches and observatories you’ve saved."}</p>
        </div>
        <div className="interior-actions">
          <Link className="button primary" href={`/login?next=${next}`}>
            Sign in <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
          <Link className="button secondary" href={`/register?next=${next}`}>Create an account</Link>
        </div>
      </div>
    );
  }
  return children(user);
}
