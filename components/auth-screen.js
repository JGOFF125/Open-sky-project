import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Bookmark, NotebookPen } from "lucide-react";
import { AuthForm } from "@/components/auth-form";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import { deepSpaceArtwork } from "@/lib/interior-artwork";

export function AuthScreen({ mode }) {
  const isRegister = mode === "register";
  return (
    <section className="shell auth-layout">
      <div className="auth-content">
        <Link className="auth-return" href="/" aria-label="OpenSky home">
          <BrandMark />
          <BrandWordmark />
        </Link>
        <h1>{isRegister ? "Create your account" : "Sign in"}</h1>
        <p className="lead">{isRegister ? "Start your observing journal and save the launches and telescopes you want to follow." : "Return to your saved resources and observing journal."}</p>
        {/* The form reads the ?next= value from the URL */}
        <Suspense fallback={<p className="workspace-status" role="status">Loading account form…</p>}>
          <AuthForm mode={mode} />
        </Suspense>
      </div>
      <aside className="auth-art" aria-label="OpenSky account features">
        <Image src={deepSpaceArtwork.image} alt={deepSpaceArtwork.alt} fill sizes="(max-width: 760px) 92vw, 46vw" />
        <div className="auth-art-content">
          <ul>
            <li><Bookmark size={19} aria-hidden="true" /> Save launches and telescope resources</li>
            <li><NotebookPen size={19} aria-hidden="true" /> Keep a private observing journal</li>
          </ul>
          <Link className="quiet-link" href="/observatory#archive">
            Explore the image archive <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
          <a className="auth-art-credit" href={deepSpaceArtwork.source} target="_blank" rel="noreferrer">{deepSpaceArtwork.credit}</a>
        </div>
      </aside>
    </section>
  );
}
