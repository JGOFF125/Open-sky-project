import Link from "next/link";
import { Rocket } from "lucide-react";
import { PageState } from "@/components/page-state";

export default function MissionNotFound() {
  return (
    <PageState icon={Rocket} title="This mission isn’t listed" description="The mission may have left the upcoming schedule, or the address may be incorrect.">
      <Link className="button primary" href="/launches">Explore current missions</Link>
      <Link className="button secondary" href="/">Back to home</Link>
    </PageState>
  );
}
