import Link from "next/link";
import { Compass } from "lucide-react";
import { PageState } from "@/components/page-state";

export default function NotFound() {
  return (
    <PageState icon={Compass} title="Page not found" description="Check the address or return to OpenSky.">
      <Link className="button primary" href="/">Back to home</Link>
      <Link className="button secondary" href="/explore">Browse telescopes</Link>
    </PageState>
  );
}
