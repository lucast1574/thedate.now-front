import type { ComponentProps } from "react";
import AuthPanel from "./auth-panel";
import StudioAuthArt from "./studio-auth-art";
import StudioHeader from "./studio-header";

type StudioAccessProps = Omit<
  ComponentProps<typeof AuthPanel>,
  "context" | "initialEmail"
> & { loadingMessage?: string };

export default function StudioAccess({
  wedding,
  loadingMessage,
  ...auth
}: StudioAccessProps) {
  return (
    <main
      className={`office studio-auth ${wedding ? "office-wedding" : "office-general"}`}
    >
      <StudioHeader wedding={wedding} />
      {loadingMessage ? (
        <p role="status" className="account-loading">
          {loadingMessage}
        </p>
      ) : (
        <div className="studio-auth-layout">
          <AuthPanel wedding={wedding} {...auth} />
          <StudioAuthArt wedding={wedding} />
        </div>
      )}
    </main>
  );
}
