import Link from "next/link";
import { Bookmark, NotebookPen } from "lucide-react";
import { PageIntro } from "@/components/page-intro";

export function PrivateWorkspace({ current, title, description, children }) {
  return (
    <section className={"shell page-section interior-page personal-page " + (current === "/journal" ? "journal-page" : "saved-page")}>
      <PageIntro title={title} description={description} />
      <nav className="interior-tabs workspace-tabs" aria-label="Your OpenSky workspace">
        <Link href="/journal" aria-current={current === "/journal" ? "page" : undefined}>
          <NotebookPen size={17} aria-hidden="true" /> Journal
        </Link>
        <Link href="/saved" aria-current={current === "/saved" ? "page" : undefined}>
          <Bookmark size={17} aria-hidden="true" /> Saved items
        </Link>
      </nav>
      {children}
    </section>
  );
}
