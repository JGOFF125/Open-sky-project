"use client";

import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { PageState } from "@/components/page-state";

export default function ErrorPage({ reset }) {
  return (
    <PageState icon={TriangleAlert} title="This page couldn’t load" description="Try loading it again, or return to the homepage.">
      <button type="button" className="button primary" onClick={reset}>Try again</button>
      <Link className="button secondary" href="/">Back to home</Link>
    </PageState>
  );
}
