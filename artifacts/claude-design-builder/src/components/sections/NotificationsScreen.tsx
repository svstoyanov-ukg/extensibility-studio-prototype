import { useState } from "react";
import {
  useBuilder,
  AppNotification,
  NotificationChannel,
  NotificationSeverity,
} from "../BuilderContext";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  Bell,
  Filter,
  ChevronDown,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Info,
  ShieldCheck,
  Send,
} from "lucide-react";

const CHANNELS: NotificationChannel[] = ["Review", "Deployment", "Workflow", "System"];
const SEVERITIES: NotificationSeverity[] = ["Action Required", "Info", "Success"];

export function NotificationsScreen() {
  const { notifications, approveNotification, rejectNotification } = useBuilder();
  const [channel, setChannel] = useState<"all" | NotificationChannel>("all");
  const [severity, setSeverity] = useState<"all" | NotificationSeverity>("all");

  const filtered = notifications.filter(
    (n) => (channel === "all" || n.channel === channel) && (severity === "all" || n.severity === severity)
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Notifications</h2>
        <p className="text-slate-500 mt-1">View notification history</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5 text-sm text-slate-500">
          <Filter className="w-4 h-4" />
          <span>Filters</span>
        </div>
        <FilterSelect
          value={channel}
          onChange={(v) => setChannel(v as "all" | NotificationChannel)}
          allLabel="All Channels"
          options={CHANNELS}
        />
        <FilterSelect
          value={severity}
          onChange={(v) => setSeverity(v as "all" | NotificationSeverity)}
          allLabel="All Severities"
          options={SEVERITIES}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <Bell className="w-12 h-12 text-slate-300" strokeWidth={1.5} />
          <p className="mt-4 text-base font-semibold text-slate-900">No notifications</p>
          <p className="mt-1 text-sm text-slate-500">
            {notifications.length === 0
              ? "Notifications from workflow executions will appear here"
              : "No notifications match the selected filters"}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((n) => (
            <NotificationRow
              key={n.id}
              notification={n}
              onApprove={() => approveNotification(n.id)}
              onReject={() => rejectNotification(n.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function FilterSelect({
  value,
  onChange,
  allLabel,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  allLabel: string;
  options: string[];
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none rounded-md border border-slate-200 bg-white pl-3 pr-8 py-1.5 text-sm text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-ring/40 hover:border-slate-300 cursor-pointer"
      >
        <option value="all">{allLabel}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
    </div>
  );
}

const SEVERITY_STYLES: Record<
  NotificationSeverity,
  { icon: typeof Info; iconWrap: string; badge: string }
> = {
  "Action Required": {
    icon: AlertTriangle,
    iconWrap: "border-amber-200 bg-amber-50 text-amber-600",
    badge: "bg-amber-50 text-amber-700 border-amber-200",
  },
  Info: {
    icon: Info,
    iconWrap: "border-blue-200 bg-blue-50 text-blue-600",
    badge: "bg-blue-50 text-blue-700 border-blue-200",
  },
  Success: {
    icon: CheckCircle2,
    iconWrap: "border-emerald-200 bg-emerald-50 text-emerald-600",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
};

const CHANNEL_ICONS: Record<NotificationChannel, typeof Info> = {
  Review: ShieldCheck,
  Deployment: Send,
  Workflow: Bell,
  System: Info,
};

function NotificationRow({
  notification: n,
  onApprove,
  onReject,
}: {
  notification: AppNotification;
  onApprove: () => void;
  onReject: () => void;
}) {
  const sev = SEVERITY_STYLES[n.severity];
  const SevIcon = sev.icon;
  const ChannelIcon = CHANNEL_ICONS[n.channel];
  const canDecide = n.channel === "Review" && n.status === "pending";

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm flex items-start gap-4">
      <div
        className={cn(
          "w-10 h-10 rounded-full border flex items-center justify-center shrink-0",
          sev.iconWrap
        )}
      >
        <SevIcon className="w-5 h-5" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-semibold text-sm text-slate-900">{n.title}</span>
          {n.status === "approved" && (
            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 shadow-none gap-1">
              <CheckCircle2 className="w-3 h-3" /> Approved
            </Badge>
          )}
          {n.status === "rejected" && (
            <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 shadow-none gap-1">
              <XCircle className="w-3 h-3" /> Rejected
            </Badge>
          )}
        </div>
        <p className="text-sm text-slate-600 mt-1">{n.message}</p>
        <div className="flex items-center gap-2 mt-2.5 flex-wrap">
          <Badge variant="outline" className="bg-slate-50 text-slate-600 border-slate-200 shadow-none gap-1 text-[11px]">
            <ChannelIcon className="w-3 h-3" /> {n.channel}
          </Badge>
          <Badge variant="outline" className={cn("shadow-none text-[11px]", sev.badge)}>
            {n.severity}
          </Badge>
          <span className="text-xs text-slate-400">{n.timestamp}</span>
        </div>
      </div>

      {canDecide && (
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onReject}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium border border-red-200 text-red-700 bg-white hover:bg-red-50 transition-colors"
          >
            <XCircle className="w-3.5 h-3.5" /> Reject
          </button>
          <button
            onClick={onApprove}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <CheckCircle2 className="w-3.5 h-3.5" /> Approve
          </button>
        </div>
      )}
    </div>
  );
}
