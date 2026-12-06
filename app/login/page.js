import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <section className="shell auth-page">
      <h1>Sign in</h1>
      <p className="lead">
        Sign in to see your saved launches, resources, and journal.
      </p>
      {/* I need Suspense because the form reads the ?next= value from the URL */}
      <Suspense fallback={<p className="lead" role="status">Loading sign-in form…</p>}>
        <AuthForm mode="login" />
      </Suspense>
    </section>
  );
}