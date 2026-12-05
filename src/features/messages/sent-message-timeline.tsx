import { useState } from "react";
import Icon from "@/components/icon";
import { useTranslator } from "@/lib/i18n/react";
import type { InboxMessage } from "./types";

export default function SentMessageTimeline({
  messages,
  timeZone,
}: {
  messages: InboxMessage[];
  timeZone: string;
}) {
  const i18n = useTranslator();
  const [copy, setCopy] = useState<{ id: string; ok: boolean }>();
  const day = new Intl.DateTimeFormat(i18n.locale, {
    dateStyle: "long",
    timeZone,
  });
  const clock = new Intl.DateTimeFormat(i18n.locale, {
    timeStyle: "short",
    timeZone,
  });
  const groups = new Map<string, InboxMessage[]>();
  for (const message of messages) {
    const label = day.format(new Date(message.createdAt));
    const group = groups.get(label);
    if (group) group.push(message);
    else groups.set(label, [message]);
  }

  async function copyMessage(message: InboxMessage) {
    try {
      await navigator.clipboard.writeText(message.text);
      setCopy({ id: message.id, ok: true });
    } catch {
      setCopy({ id: message.id, ok: false });
    }
  }

  return (
    <div className="sent-message-timeline">
      {Array.from(groups, ([label, group]) => (
        <section key={label} className="sent-message-day">
          <h4>{label}</h4>
          <ol>
            {group.map((message) => (
              <li key={message.id}>
                <p>{message.text || message.media?.filename}</p>
                <div className="sent-message-meta">
                  <time dateTime={message.createdAt}>
                    {clock.format(new Date(message.createdAt))}
                  </time>
                  {message.text && (
                    <button
                      type="button"
                      aria-label={i18n("Copiar mensaje")}
                      title={i18n("Copiar mensaje")}
                      onClick={() => void copyMessage(message)}
                    >
                      <Icon
                        name={
                          copy?.id === message.id && copy.ok
                            ? "lucide:check"
                            : "lucide:copy"
                        }
                      />
                    </button>
                  )}
                </div>
                {copy?.id === message.id && (
                  <small role="status">
                    {i18n(
                      copy.ok
                        ? "Mensaje copiado"
                        : "No se pudo copiar el mensaje.",
                    )}
                  </small>
                )}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
