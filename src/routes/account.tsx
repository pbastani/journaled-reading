import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth/client";
import { RedirectToSignIn, UserButton } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { getProfile, saveProfile } from "@/lib/journal/server";

export const Route = createFileRoute("/account")({ component: AccountPage });

function AccountPage() {
  const { user, isPending } = useCurrentUserState();
  const [displayName, setDisplayName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.id) return;
    void getProfile().then((profile) => {
      setDisplayName(profile.displayName || user.displayName || "");
    });
  }, [user?.id, user?.displayName]);

  if (isPending) return <main className="p-8 text-muted">Opening your account…</main>;
  if (!user) return <RedirectToSignIn />;

  return (
    <main className="mx-auto max-w-lg px-4 py-8">
      <div className="flex items-center justify-between gap-3">
        <Link to="/" className="text-sm text-muted">
          Back to the text
        </Link>
        <UserButton />
      </div>
      <h1 className="mt-6 font-display text-4xl">Profile</h1>
      <p className="mt-1 text-sm text-muted">{user.primaryEmail}</p>
      <form
        className="mt-6 grid gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setError("");
          setMessage("");
          void saveProfile({ data: { displayName } })
            .then(async () => {
              await authClient.updateUser({ name: displayName }).catch(() => undefined);
              setMessage("Name saved.");
            })
            .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not save."));
        }}
      >
        <label className="grid gap-1 text-sm">
          Name shown in the journal
          <input
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            className="min-h-11 rounded-lg border border-line bg-sheet px-3 text-base"
          />
        </label>
        <button type="submit" className="min-h-11 w-fit rounded-full bg-accent px-5 text-sm text-accent-ink">
          Save profile
        </button>
      </form>
      <form
        className="mt-8 grid gap-3 border-t border-line pt-6"
        onSubmit={(event) => {
          event.preventDefault();
          setError("");
          setMessage("");
          void authClient
            .changePassword({
              currentPassword,
              newPassword,
              revokeOtherSessions: true,
            })
            .then((result) => {
              if (result.error) {
                setError(result.error.message ?? "Could not change the password.");
                return;
              }
              setCurrentPassword("");
              setNewPassword("");
              setMessage("Password changed.");
            })
            .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not change the password."));
        }}
      >
        <h2 className="font-display text-2xl">Change password</h2>
        <p className="text-sm text-muted">
          This is the reset. It asks for the current password because mail is not sent from the journal.
        </p>
        <label className="grid gap-1 text-sm">
          Current password
          <input
            type="password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            className="min-h-11 rounded-lg border border-line bg-sheet px-3 text-base"
            autoComplete="current-password"
          />
        </label>
        <label className="grid gap-1 text-sm">
          New password
          <input
            type="password"
            minLength={8}
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            className="min-h-11 rounded-lg border border-line bg-sheet px-3 text-base"
            autoComplete="new-password"
          />
        </label>
        <button type="submit" className="min-h-11 w-fit rounded-full border border-line bg-sheet px-5 text-sm">
          Update password
        </button>
      </form>
      {message ? <p className="mt-4 text-sm text-ink">{message}</p> : null}
      {error ? <p className="mt-4 text-sm text-accent">{error}</p> : null}
    </main>
  );
}
