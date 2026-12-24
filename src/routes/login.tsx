import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { GROK_PROVIDERS, authClient, authEnabled, signIn } from "@/lib/auth/client";
import { SignedIn } from "@/lib/auth/gates";

export const Route = createFileRoute("/login")({ component: LoginPage });

function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      if (mode === "up") {
        const result = await authClient.signUp.email({
          name: name.trim() || "Reader",
          email: email.trim(),
          password,
          callbackURL: "/",
        });
        if (result.error) setError(result.error.message ?? "Could not create the account.");
        else await navigate({ to: "/" });
      } else {
        const result = await authClient.signIn.email({
          email: email.trim(),
          password,
          callbackURL: "/",
        });
        if (result.error) setError(result.error.message ?? "Could not sign in.");
        else await navigate({ to: "/" });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="mx-auto grid min-h-screen max-w-md place-items-center px-4 py-10">
      <div className="w-full rounded-card border border-line bg-sheet p-6">
        <p className="font-display text-3xl text-ink">Journaled Reading</p>
        <p className="mt-1 text-sm text-muted">Sign in to keep notes with the text.</p>
        {!authEnabled ? (
          <p className="mt-6 text-sm text-muted">Sign-in is disabled.</p>
        ) : (
          <>
            <div className="mt-6 grid gap-2">
              {GROK_PROVIDERS.map((provider) => (
                <button
                  key={provider.providerId}
                  type="button"
                  onClick={() => signIn(provider.providerId, { callbackURL: "/" })}
                  className="group min-h-11 rounded-full border border-line bg-paper px-4 text-sm"
                >
                  Continue with {provider.label}
                </button>
              ))}
            </div>
            <form className="mt-6 grid gap-3" onSubmit={submit}>
              {mode === "up" ? (
                <label className="grid gap-1 text-sm">
                  Name
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="min-h-11 rounded-lg border border-line bg-paper px-3 text-base"
                    autoComplete="name"
                  />
                </label>
              ) : null}
              <label className="grid gap-1 text-sm">
                Email
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="min-h-11 rounded-lg border border-line bg-paper px-3 text-base"
                  autoComplete="email"
                />
              </label>
              <label className="grid gap-1 text-sm">
                Password
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="min-h-11 rounded-lg border border-line bg-paper px-3 text-base"
                  autoComplete={mode === "up" ? "new-password" : "current-password"}
                />
              </label>
              {error ? <p className="text-sm text-accent">{error}</p> : null}
              <button
                type="submit"
                disabled={pending}
                className="min-h-11 rounded-full bg-accent text-sm font-medium text-accent-ink disabled:opacity-60"
              >
                {pending ? "Please wait…" : mode === "up" ? "Create account" : "Sign in"}
              </button>
            </form>
            <button
              type="button"
              className="mt-4 text-sm text-accent"
              onClick={() => setMode(mode === "in" ? "up" : "in")}
            >
              {mode === "in" ? "Need an account? Create one" : "Already have an account? Sign in"}
            </button>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              A forgotten password cannot be mailed from here. After you sign in, change it on your profile.
            </p>
          </>
        )}
        <SignedIn>
          <Link to="/" className="mt-4 inline-block text-sm text-accent">
            Back to the text
          </Link>
        </SignedIn>
      </div>
    </main>
  );
}
