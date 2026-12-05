import Link from "next/link";
import UserAvatar from "@/components/user-avatar";
import type { User } from "@/lib/events/types";
import { useTranslator } from "@/lib/i18n/react";
import ProductAlternative from "./product-alternative";

export default function WorkspaceAccount({
  user,
  wedding,
  current,
}: {
  user: User;
  wedding: boolean;
  current: boolean;
}) {
  const i18n = useTranslator();
  return (
    <div className="workspace-sidebar-bottom">
      {!user.sharedAccessOnly && <ProductAlternative wedding={wedding} />}
      <Link
        className="workspace-user"
        href="/profile"
        aria-label={i18n("Mi perfil")}
        aria-current={current ? "page" : undefined}
      >
        <UserAvatar user={user} />
        <span>
          <strong>{user.name}</strong>
          <small>{i18n("Mi perfil")}</small>
        </span>
      </Link>
    </div>
  );
}
