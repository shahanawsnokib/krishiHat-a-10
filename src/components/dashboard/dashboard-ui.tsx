import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

export function PageHeading({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="break-words text-2xl font-bold tracking-tight sm:text-[2rem]">
          {title}
        </h1>
        {description && (
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}
export function Panel({
  title,
  description,
  children,
  className,
}: {
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "min-w-0 rounded-2xl border border-border bg-card p-4 sm:p-6",
        className,
      )}
    >
      {title && <h2 className="text-lg font-bold">{title}</h2>}
      {description && (
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      )}
      <div className={title ? "mt-5" : ""}>{children}</div>
    </section>
  );
}
export function Stat({
  label,
  value,
  icon: Icon,
  detail,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  detail?: string;
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-border bg-card p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-muted text-primary">
          <Icon className="size-5" />
        </span>
      </div>
      <p className="mt-3 wrap-anywhere text-xl font-bold tracking-tight sm:text-3xl">
        {value}
      </p>
      {detail && <p className="mt-2 text-xs text-muted-foreground">{detail}</p>}
    </div>
  );
}
export function Status({ value }: { value: string }) {
  const color = [
    "Open",
    "Verified",
    "Confirmed",
    "Delivered",
    "Demo paid",
    "Active",
  ].includes(value)
    ? "bg-emerald-50 text-emerald-800"
    : ["Cancelled", "Rejected", "Inactive"].includes(value)
      ? "bg-red-50 text-red-800"
      : ["Dispatched", "Demo refunded"].includes(value)
        ? "bg-blue-50 text-blue-800"
        : "bg-amber-50 text-amber-900";
  return (
    <span
      className={cn(
        "inline-flex max-w-full rounded-full px-2.5 py-1 text-xs font-semibold",
        color,
      )}
    >
      {value}
    </span>
  );
}
export function Empty({
  message = "Nothing to display yet.",
}: {
  message?: string;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
      <Inbox className="size-7 text-primary" />
      <p>{message}</p>
    </div>
  );
}
export function DataTable({
  headings,
  children,
}: {
  headings: string[];
  children: ReactNode;
}) {
  return (
    <div className="dashboard-table-container">
      <div className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-ring" role="region" aria-label={headings.join(", ")} tabIndex={0}>
      <table role="table" className="dashboard-table w-full text-left text-sm">
        <thead role="rowgroup">
          <tr role="row" className="bg-muted/70">
            {headings.map((heading) => (
              <th
                key={heading}
                scope="col"
                role="columnheader"
                className="whitespace-nowrap px-4 py-3 font-semibold text-muted-foreground"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="divide-y divide-border">{children}</tbody>
      </table>
      </div>
    </div>
  );
}

export function TableCell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <td role="cell" className="px-4 py-4 align-middle">
      <span aria-hidden="true" className="dashboard-cell-label">{label}</span>
      <div className="min-w-0 wrap-anywhere">{children}</div>
    </td>
  );
}

export const field =
  "h-11 w-full min-w-0 rounded-xl border border-border bg-background px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring/40 sm:text-sm";

export function Bars({
  values,
  prefix = "",
}: {
  values: { label: string; value: number }[];
  prefix?: string;
}) {
  const max = Math.max(1, ...values.map((item) => item.value));
  return values.length ? (
    <div className="space-y-4">
      {values.map((item) => (
        <div key={item.label}>
          <div className="mb-2 flex justify-between gap-3 text-sm">
            <span className="truncate">{item.label}</span>
            <span className="font-semibold tabular-nums">
              {prefix}
              {item.value.toLocaleString("en-BD")}
            </span>
          </div>
          <div className="h-2 rounded-full bg-muted">
            <div
              className="h-2 rounded-full bg-[#78a15e]"
              style={{ width: (100 * item.value) / max + "%" }}
            />
          </div>
        </div>
      ))}
    </div>
  ) : (
    <Empty />
  );
}
