import Icon from "@/components/icon";
import { useTranslator } from "@/lib/i18n/react";

export type CampaignMode = "broadcast" | "reminder" | "date_change" | "history";

export default function CampaignToolbar({
  showBroadcast,
  showReminder,
  dateNotice,
  onOpen,
}: {
  showBroadcast: boolean;
  showReminder: boolean;
  dateNotice?: string;
  onOpen: (mode: CampaignMode) => void;
}) {
  const i18n = useTranslator();
  return (
    <div className="inbox-campaign-actions">
      {showBroadcast && (
        <button
          className="office-button inbox-new-message"
          type="button"
          aria-haspopup="dialog"
          onClick={() => onOpen("broadcast")}
        >
          <Icon name="lucide:square-pen" /> {i18n("Nuevo mensaje para todos")}
        </button>
      )}
      {showReminder && (
        <button
          className="quiet-button"
          type="button"
          aria-haspopup="dialog"
          onClick={() => onOpen("reminder")}
        >
          <Icon name="lucide:calendar-clock" />{" "}
          {i18n("Recordatorio del evento")}
        </button>
      )}
      <button
        className="quiet-button"
        type="button"
        aria-haspopup="dialog"
        onClick={() => onOpen("history")}
      >
        <Icon name="lucide:clock" /> {i18n("Historial de envíos")}
      </button>
      {dateNotice && (
        <button
          className="quiet-button inbox-date-notice-action"
          type="button"
          aria-haspopup="dialog"
          onClick={() => onOpen("date_change")}
        >
          <Icon name="lucide:calendar-clock" /> {i18n(dateNotice)}
        </button>
      )}
    </div>
  );
}
