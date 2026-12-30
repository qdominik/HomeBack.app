import type { ComponentType, ReactNode } from "react";
import Link from "next/link";
import { MapPinLineIcon } from "@phosphor-icons/react/dist/ssr/MapPinLine";
import { EntityIcon } from "@/components/icons/entity-icon";
import { ItemPhotoThumbnail } from "@/components/items/item-photo-thumbnail";
import { buttonClassName } from "@/components/ui/button";
import type { DashboardWidgetData } from "@/lib/dashboard/dashboard-widgets";
import { t } from "@/lib/i18n";
import { routes } from "@/lib/routes";
import { getAppContext } from "@/lib/app-context";
import { uiTokens } from "@/lib/ui/tokens";
import {
  dashboardModuleDefinitions,
  type DashboardModuleDefinition,
} from "@/lib/dashboard/module-registry";

export type DashboardModuleRenderer = ComponentType<{
  data: DashboardWidgetData;
  definition: DashboardModuleDefinition;
}>;

export type DashboardModuleRegistration = {
  definition: DashboardModuleDefinition;
  /**
   * Body renderer. Soon modules delegate to the shared SoonModuleBody
   * placeholder and must never render functional content. When a module
   * becomes available, its entry in `renderers` is swapped for the real
   * implementation.
   */
  Render: DashboardModuleRenderer;
};

export function SoonModuleBody() {
  return (
    <div className="mt-auto pt-4">
      <p className="text-sm font-medium text-muted">
        {t.status.soonDescription}
      </p>
    </div>
  );
}

function WidgetMessage({
  action,
  children,
  error = false,
}: {
  action?: { href: string; label: string };
  children: ReactNode;
  error?: boolean;
}) {
  return (
    <div
      className={`mt-4 rounded-control border px-4 py-3 text-sm font-medium ${
        error
          ? "ui-status-danger"
          : "border-dashed border-line bg-surface-muted/60 text-center text-muted"
      }`}
    >
      <p role={error ? "alert" : "status"}>{children}</p>
      {action ? (
        <Link
          className={`${buttonClassName({ variant: "secondary" })} ${uiTokens.focusRing} mt-3 w-full sm:w-auto`}
          href={action.href}
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}

function formatItemCount(count: number) {
  return t.dashboard.itemCount.replace("{count}", String(count));
}

export function RecentItemsDashboardModule({ data }: { data: DashboardWidgetData }) {
  if (data.recentItems.kind === "error") {
    return <WidgetMessage error>{t.dashboard.widgetReadError}</WidgetMessage>;
  }

  if (!data.recentItems.data.length) {
    return (
      <WidgetMessage action={{ href: routes.items, label: t.navigation.items }}>
        {t.dashboard.emptyRecentItems}
      </WidgetMessage>
    );
  }

  return (
    <ul className="mt-4 min-w-0 divide-y divide-line" data-widget-content="recent-items">
      {data.recentItems.data.map((item) => (
        <li key={item.id}>
          <Link
            className={`flex min-w-0 items-center gap-3 rounded-control py-3 first:pt-0 last:pb-0 hover:text-accent-text ${uiTokens.focusRing}`}
            href={`${routes.items}?focus=${item.id}`}
          >
            <ItemPhotoThumbnail
              alt={item.name}
              iconKey={item.iconKey}
              previewUrl={item.previewUrl}
            />
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-foreground">
                {item.name}
              </span>
              <span className="mt-0.5 block truncate text-xs text-muted">
                {item.location ?? t.dashboard.itemSearch.noLocation}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function ExpiringItemsDashboardModule() {
  return <SoonModuleBody />;
}

export function CategoryCountDashboardModule({ data }: { data: DashboardWidgetData }) {
  if (
    data.categories.kind === "error" ||
    data.unlocatedItemCount.kind === "error"
  ) {
    return <WidgetMessage error>{t.dashboard.widgetReadError}</WidgetMessage>;
  }

  if (!data.categories.data.length && data.unlocatedItemCount.data === 0) {
    return (
      <WidgetMessage action={{ href: routes.items, label: t.navigation.items }}>
        {t.dashboard.emptyCategoryCounts}
      </WidgetMessage>
    );
  }

  return (
    <ul className="mt-4 grid min-w-0 gap-2 sm:grid-cols-2" data-widget-content="category-count">
      {data.categories.data.map((category) => (
        <li className="min-w-0" key={category.id}>
          <Link
            className={`flex min-h-12 min-w-0 items-center gap-3 rounded-control border border-line bg-surface-muted/40 px-3 py-2 hover:border-primary-graphic/50 ${uiTokens.focusRing}`}
            href={`${routes.items}?category=${category.id}`}
          >
            <EntityIcon
              className="shrink-0 text-accent-text"
              group="item"
              iconKey={category.iconKey}
              size={20}
              weight="duotone"
            />
            <span className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">
              {category.name}
            </span>
            <span
              aria-label={formatItemCount(category.count)}
              className="inline-flex min-w-7 justify-center rounded-full bg-accent-soft px-2 py-1 text-xs font-bold text-accent-soft-text"
            >
              {category.count}
            </span>
          </Link>
        </li>
      ))}
      <li className="min-w-0">
        <Link
          className={`flex min-h-12 min-w-0 items-center gap-3 rounded-control border border-line bg-surface-muted/40 px-3 py-2 hover:border-primary-graphic/50 ${uiTokens.focusRing}`}
          href={`${routes.items}?view=unlocated`}
        >
          <MapPinLineIcon
            aria-hidden="true"
            className="shrink-0 text-accent-text"
            size={20}
            weight="duotone"
          />
          <span className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">
            {t.dashboard.unlocatedItems}
          </span>
          <span
            aria-label={formatItemCount(data.unlocatedItemCount.data)}
            className="inline-flex min-w-7 justify-center rounded-full bg-accent-soft px-2 py-1 text-xs font-bold text-accent-soft-text"
          >
            {data.unlocatedItemCount.data}
          </span>
        </Link>
      </li>
    </ul>
  );
}

export function ActivityDashboardModule() {
  return <SoonModuleBody />;
}

export function RoomsDashboardModule({ data }: { data: DashboardWidgetData }) {
  if (data.rooms.kind === "error") {
    return <WidgetMessage error>{t.dashboard.widgetReadError}</WidgetMessage>;
  }

  if (!data.rooms.data.length) {
    return (
      <WidgetMessage action={{ href: routes.home, label: t.navigation.home }}>
        {t.dashboard.emptyRooms}
      </WidgetMessage>
    );
  }

  return (
    <ul className="mt-4 grid min-w-0 gap-2 sm:grid-cols-2" data-widget-content="rooms">
      {data.rooms.data.map((room) => (
        <li className="min-w-0" key={room.id}>
          <Link
            className={`flex min-h-12 min-w-0 items-center gap-3 rounded-control border border-line bg-surface-muted/40 px-3 py-2 hover:border-primary-graphic/50 ${uiTokens.focusRing}`}
            href={`${routes.home}#room-${room.id}`}
          >
            <EntityIcon
              className="shrink-0 text-accent-text"
              group="room"
              iconKey={room.iconKey}
              size={20}
              weight="duotone"
            />
            <span className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">
              {room.name}
            </span>
            <span className="shrink-0 text-xs font-medium text-muted">
              {formatItemCount(room.itemCount)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function DocumentsDashboardModule() {
  return <SoonModuleBody />;
}

export function SchoolScheduleDashboardModule() {
  return <SoonModuleBody />;
}

export async function ShoppingListDashboardModule() {
  const { household, supabase } = await getAppContext();
  if (!household) return null;
  const { count, error } = await supabase.from("shopping_item").select("id", { count: "exact", head: true })
    .eq("household_id", household.id).eq("purchased", false);
  const summary = count ? t.shopping.remaining + " · " + count : t.shopping.empty;
  return (
    <WidgetMessage action={{ href: routes.shoppingList, label: t.shopping.open }} error={!!error}>
      {error ? t.dashboard.widgetReadError : summary}
    </WidgetMessage>
  );
}

const renderers: Record<
  DashboardModuleDefinition["key"],
  DashboardModuleRenderer
> = {
  "recent-items": RecentItemsDashboardModule,
  "expiring-items": ExpiringItemsDashboardModule,
  "category-count": CategoryCountDashboardModule,
  activity: ActivityDashboardModule,
  rooms: RoomsDashboardModule,
  documents: DocumentsDashboardModule,
  "school-schedule": SchoolScheduleDashboardModule,
  "shopping-list": ShoppingListDashboardModule,
};

/**
 * Runtime registry: single source combining module metadata with its
 * renderer. Dashboard and Settings both read from this list; personalization
 * uses only `definition`, rendering uses `Render`.
 */
export const dashboardModuleRegistrations: DashboardModuleRegistration[] =
  dashboardModuleDefinitions.map((definition) => ({
    definition,
    Render: renderers[definition.key],
  }));

const registrationsByKey = new Map(
  dashboardModuleRegistrations.map((registration) => [
    registration.definition.key,
    registration,
  ]),
);

export function getDashboardModuleRegistration(
  key: DashboardModuleDefinition["key"],
): DashboardModuleRegistration | null {
  return registrationsByKey.get(key) ?? null;
}

export function DashboardModuleIcon({
  definition,
  size = 20,
}: {
  definition: DashboardModuleDefinition;
  size?: number;
}) {
  return (
    <EntityIcon
      aria-hidden="true"
      className="shrink-0 text-accent-text"
      iconKey={definition.icon}
      size={size}
      weight="duotone"
    />
  );
}
