import { useLayoutEffect, useRef } from "react";
import type { InboxMessage } from "./types";

export function useThreadScroll(messages: InboxMessage[], active: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  const previous = useRef<{ oldest?: string; newest?: string; height: number }>(
    null,
  );
  const oldest = messages[0]?.id;
  const newest = messages.at(-1)?.id;
  const outgoing = messages.at(-1)?.direction === "out";

  useLayoutEffect(() => {
    const thread = ref.current;
    if (!active || !thread) return;
    const before = previous.current;
    const height = thread.scrollHeight;
    if (oldest !== before?.oldest && newest === before?.newest) {
      thread.scrollTop += height - (before?.height ?? height);
    } else if (
      !before ||
      (newest !== before.newest && (pinned.current || outgoing))
    ) {
      thread.scrollTop = height;
    }
    previous.current = { oldest, newest, height };
  }, [active, oldest, newest, outgoing]);

  function onScroll() {
    const thread = ref.current;
    if (thread)
      pinned.current =
        thread.scrollHeight - thread.scrollTop - thread.clientHeight < 64;
  }

  return { ref, onScroll };
}
