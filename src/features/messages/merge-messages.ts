import type { InboxMessage } from "./types";

export function mergeMessages(
  current: InboxMessage[],
  incoming: InboxMessage[],
  guestId: string,
) {
  const messages = new Map(
    current
      .filter((message) => message.guestId === guestId)
      .map((message) => [message.id, message]),
  );
  for (const message of incoming) messages.set(message.id, message);
  return [...messages.values()].sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt),
  );
}
