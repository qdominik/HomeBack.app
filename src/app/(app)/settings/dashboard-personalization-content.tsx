"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useFormStatus } from "react-dom";
import { CaretDownIcon } from "@phosphor-icons/react/dist/csr/CaretDown";
import { CaretUpIcon } from "@phosphor-icons/react/dist/csr/CaretUp";
import { DotsSixVerticalIcon } from "@phosphor-icons/react/dist/csr/DotsSixVertical";
import { saveDashboardPreferences } from "@/app/(app)/settings/actions";
import { StatusBadge } from "@/components/status-badge";
import { buttonClassName } from "@/components/ui/button";
import {
  getDefaultDashboardModuleOrder,
  isDefaultDashboardModuleOrder,
} from "@/lib/dashboard/dashboard-preferences";
import { t } from "@/lib/i18n";
import { uiTokens } from "@/lib/ui/tokens";

export type PersonalizableModule = {
  key: string;
  title: string;
  description: string;
  soon: boolean;
};

type DashboardPersonalizationContentProps = {
  modules: PersonalizableModule[];
  initiallyVisibleKeys: string[];
  initialModuleOrder: string[];
};

function formatCopy(template: string, values: Record<string, string | number>) {
  return Object.entries(values).reduce(
    (result, [key, value]) => result.replaceAll(`{${key}}`, String(value)),
    template,
  );
}

function moveItem(keys: string[], fromIndex: number, toIndex: number): string[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= keys.length ||
    toIndex >= keys.length
  ) {
    return keys;
  }

  const next = [...keys];
  const [item] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, item);
  return next;
}

function SaveButton() {
  const { pending } = useFormStatus();

  return (
    <button
      className={buttonClassName({ variant: "primary" })}
      disabled={pending}
      type="submit"
    >
      {pending
        ? t.modules.settings.dashboardPersonalizationSaving
        : t.modules.settings.dashboardPersonalizationSave}
    </button>
  );
}

const moduleToggleClassName =
  "h-6 w-10 shrink-0 cursor-pointer appearance-none rounded-full border border-line bg-surface-muted transition-colors " +
  "before:absolute before:left-0.5 before:top-1/2 before:h-5 before:w-5 before:-translate-y-1/2 " +
  "before:rounded-full before:bg-foreground before:shadow before:transition-transform before:content-[''] " +
  "checked:border-primary-graphic checked:bg-primary checked:before:translate-x-4 checked:before:bg-on-primary";

// A few pixels of pointer travel must not reorder anything. The drag only
// becomes active once the primary pointer passes this threshold.
const DRAG_START_THRESHOLD_PX = 6;

export function DashboardPersonalizationContent({
  modules,
  initiallyVisibleKeys,
  initialModuleOrder,
}: DashboardPersonalizationContentProps) {
  const modulesByKey = useMemo(
    () => new Map(modules.map((module) => [module.key, module])),
    [modules],
  );
  const defaultOrder = useMemo(() => getDefaultDashboardModuleOrder(), []);
  const listId = useId();
  const orderHintId = useId();
  const itemRefs = useRef<Array<HTMLLIElement | null>>([]);
  const dragStateRef = useRef<{
    key: string;
    pointerId: number;
    originY: number;
    active: boolean;
    target: HTMLButtonElement;
    snapshot: string[];
  } | null>(null);

  const [orderedKeys, setOrderedKeys] = useState(() => {
    const known = initialModuleOrder.filter((key) => modulesByKey.has(key));
    const knownSet = new Set(known);
    const missing = modules
      .map((module) => module.key)
      .filter((key) => !knownSet.has(key));
    return [...known, ...missing];
  });
  const [visibleKeys, setVisibleKeys] = useState(
    () => new Set(initiallyVisibleKeys),
  );
  const [draggingKey, setDraggingKey] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  // Mirrors the rendered order for pointer handlers registered on window, so
  // they always read the order produced by the previous move.
  const orderedKeysRef = useRef(orderedKeys);

  useEffect(() => {
    orderedKeysRef.current = orderedKeys;
  }, [orderedKeys]);

  const announceMove = useCallback(
    (key: string, nextOrder: string[]) => {
      const entry = modulesByKey.get(key);
      if (!entry) {
        return;
      }

      const position = nextOrder.indexOf(key) + 1;
      setAnnouncement(
        formatCopy(t.modules.settings.dashboardPersonalizationReorderAnnouncement, {
          title: entry.title,
          position,
          total: nextOrder.length,
        }),
      );
    },
    [modulesByKey],
  );

  const reorderTo = useCallback(
    (fromIndex: number, toIndex: number) => {
      setOrderedKeys((current) => {
        const next = moveItem(current, fromIndex, toIndex);
        if (next !== current && next[toIndex]) {
          announceMove(next[toIndex], next);
        }
        return next;
      });
    },
    [announceMove],
  );

  const handleMoveByOffset = useCallback(
    (index: number, offset: number) => {
      reorderTo(index, index + offset);
    },
    [reorderTo],
  );

  const handleResetOrder = useCallback(() => {
    setOrderedKeys([...defaultOrder]);
    setAnnouncement(t.modules.settings.dashboardPersonalizationResetOrder);
  }, [defaultOrder]);

  const findDropIndex = useCallback((clientY: number, fromIndex: number) => {
    const refs = itemRefs.current;
    let target = fromIndex;

    for (let index = 0; index < refs.length; index += 1) {
      const node = refs[index];
      if (!node) {
        continue;
      }
      const rect = node.getBoundingClientRect();
      const midpoint = rect.top + rect.height / 2;
      if (clientY < midpoint) {
        target = index;
        break;
      }
      target = index;
    }

    return target;
  }, []);

  const releasePointerCapture = useCallback(
    (target: HTMLButtonElement, pointerId: number) => {
      if (!target.hasPointerCapture(pointerId)) {
        return;
      }

      try {
        target.releasePointerCapture(pointerId);
      } catch {
        // Capture may already be gone (lostpointercapture, cancelled pointer).
      }
    },
    [],
  );

  const cancelDrag = useCallback(
    (pointerId?: number) => {
      const drag = dragStateRef.current;
      if (!drag || (pointerId !== undefined && drag.pointerId !== pointerId)) {
        return;
      }

      dragStateRef.current = null;
      setOrderedKeys(drag.snapshot);
      setDraggingKey(null);
      setAnnouncement(
        t.modules.settings.dashboardPersonalizationCancelAnnouncement,
      );
      releasePointerCapture(drag.target, drag.pointerId);
    },
    [releasePointerCapture],
  );

  /**
   * Chromium implicitly releases pointer capture whenever React reorders the
   * list, because the row node is moved in the DOM. That is not a cancelled
   * gesture: the pointer is still pressed and window listeners still receive
   * the moves. Capture loss with no pressed button, however, means the gesture
   * ended outside our pointerup handler, so the pre-drag order is restored.
   */
  const handleLostPointerCapture = useCallback(
    (event: ReactPointerEvent<HTMLButtonElement>) => {
      const drag = dragStateRef.current;
      if (!drag || drag.pointerId !== event.pointerId) {
        return;
      }

      if (!event.buttons) {
        cancelDrag(event.pointerId);
        return;
      }

      try {
        drag.target.setPointerCapture(event.pointerId);
      } catch {
        // Window-level listeners keep the gesture alive without capture.
      }
    },
    [cancelDrag],
  );

  useEffect(() => {
    if (!draggingKey) {
      return;
    }

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") {
        return;
      }

      event.preventDefault();
      cancelDrag();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [cancelDrag, draggingKey]);

  const handlePointerDown = (
    event: ReactPointerEvent<HTMLButtonElement>,
    key: string,
  ) => {
    if (!event.isPrimary || event.button !== 0) {
      return;
    }

    event.preventDefault();
    const target = event.currentTarget;

    try {
      target.setPointerCapture(event.pointerId);
    } catch {
      // Synthetic/test pointers are not always capturable; pointer events on
      // the handle still drive the gesture.
    }

    dragStateRef.current = {
      key,
      pointerId: event.pointerId,
      originY: event.clientY,
      active: false,
      target,
      snapshot: [...orderedKeys],
    };
  };

  const processPointerMove = useCallback(
    (event: { clientY: number; isPrimary: boolean; pointerId: number }) => {
      const drag = dragStateRef.current;
      if (!drag || drag.pointerId !== event.pointerId || !event.isPrimary) {
        return;
      }

      if (!drag.active) {
        if (Math.abs(event.clientY - drag.originY) < DRAG_START_THRESHOLD_PX) {
          return;
        }

        drag.active = true;
        setDraggingKey(drag.key);
      }

      const fromIndex = orderedKeysRef.current.indexOf(drag.key);
      if (fromIndex < 0) {
        return;
      }

      const toIndex = findDropIndex(event.clientY, fromIndex);
      if (toIndex !== fromIndex) {
        reorderTo(fromIndex, toIndex);
      }
    },
    [findDropIndex, reorderTo],
  );

  const endDrag = useCallback(
    (pointerId: number) => {
      const drag = dragStateRef.current;
      if (!drag || drag.pointerId !== pointerId) {
        return;
      }

      // Clear the ref before releasing capture: release triggers
      // lostpointercapture, which must not be treated as a cancelled gesture.
      dragStateRef.current = null;
      setDraggingKey(null);
      releasePointerCapture(drag.target, pointerId);
    },
    [releasePointerCapture],
  );

  // Pointer capture is not guaranteed (synthetic pointers, browser gestures),
  // so window listeners keep the gesture alive until the primary pointer ends.
  // They are registered once and only act while a drag ref exists.
  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => processPointerMove(event);
    const handlePointerUp = (event: PointerEvent) => endDrag(event.pointerId);
    const handlePointerCancel = (event: PointerEvent) =>
      cancelDrag(event.pointerId);

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerCancel);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerCancel);
    };
  }, [cancelDrag, endDrag, processPointerMove]);

  const handleItemKeyDown = (
    event: KeyboardEvent<HTMLLIElement>,
    index: number,
  ) => {
    if (event.key === "ArrowUp" && index > 0) {
      event.preventDefault();
      handleMoveByOffset(index, -1);
      queueMicrotask(() => itemRefs.current[index - 1]?.focus());
      return;
    }

    if (event.key === "ArrowDown" && index < orderedKeys.length - 1) {
      event.preventDefault();
      handleMoveByOffset(index, 1);
      queueMicrotask(() => itemRefs.current[index + 1]?.focus());
    }
  };

  const isDefaultOrder = isDefaultDashboardModuleOrder(orderedKeys);

  return (
    <form action={saveDashboardPreferences} className="space-y-4">
      {orderedKeys.map((key) => (
        <input key={`order-${key}`} name="module_order" type="hidden" value={key} />
      ))}

      <p className="text-sm leading-6 text-muted" id={orderHintId}>
        {t.modules.settings.dashboardPersonalizationOrderHint}
      </p>

      <ul
        aria-label={t.modules.settings.dashboardPersonalizationListLabel}
        className="divide-y divide-line overflow-hidden rounded-control border border-line bg-surface"
        id={listId}
      >
        {orderedKeys.map((key, index) => {
          const entry = modulesByKey.get(key);
          if (!entry) {
            return null;
          }

          const isDragging = draggingKey === key;
          const checked = visibleKeys.has(key);

          return (
            <li
              aria-keyshortcuts="ArrowUp ArrowDown"
              aria-posinset={index + 1}
              aria-setsize={orderedKeys.length}
              className={`transition-colors hover:bg-surface-muted/50 motion-reduce:transition-none ${
                isDragging ? "bg-surface-muted/80 shadow-card" : ""
              }`}
              data-module-key={key}
              key={key}
              onKeyDown={(event) => handleItemKeyDown(event, index)}
              ref={(node) => {
                itemRefs.current[index] = node;
              }}
              tabIndex={0}
            >
              <div className="flex items-start gap-2 px-3 py-3 sm:items-center sm:gap-3 sm:px-5 sm:py-3.5">
                <div className="flex shrink-0 flex-col items-center gap-1 pt-0.5 sm:flex-row sm:pt-0">
                  <button
                    aria-describedby={orderHintId}
                    aria-label={formatCopy(
                      t.modules.settings.dashboardPersonalizationDragHandle,
                      { title: entry.title },
                    )}
                    className={`${buttonClassName({
                      size: "icon",
                      variant: "ghost",
                    })} ${uiTokens.focusRing} cursor-grab touch-none active:cursor-grabbing`}
                    onLostPointerCapture={handleLostPointerCapture}
                    onPointerDown={(event) => handlePointerDown(event, key)}
                    type="button"
                  >
                    <DotsSixVerticalIcon aria-hidden="true" size={18} />
                  </button>
                  <div className="flex flex-col gap-1 sm:flex-row">
                    <button
                      aria-label={formatCopy(
                        t.modules.settings.dashboardPersonalizationMoveUp,
                        { title: entry.title },
                      )}
                      className={`${buttonClassName({
                        size: "icon",
                        variant: "ghost",
                      })} ${uiTokens.focusRing} disabled:opacity-40`}
                      disabled={index === 0}
                      onClick={() => handleMoveByOffset(index, -1)}
                      type="button"
                    >
                      <CaretUpIcon aria-hidden="true" size={16} />
                    </button>
                    <button
                      aria-label={formatCopy(
                        t.modules.settings.dashboardPersonalizationMoveDown,
                        { title: entry.title },
                      )}
                      className={`${buttonClassName({
                        size: "icon",
                        variant: "ghost",
                      })} ${uiTokens.focusRing} disabled:opacity-40`}
                      disabled={index === orderedKeys.length - 1}
                      onClick={() => handleMoveByOffset(index, 1)}
                      type="button"
                    >
                      <CaretDownIcon aria-hidden="true" size={16} />
                    </button>
                  </div>
                </div>

                <label className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-3">
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-sm font-semibold text-foreground">
                        {entry.title}
                      </span>
                      {entry.soon ? <StatusBadge status="soon" /> : null}
                    </span>
                    <span className="mt-0.5 block text-sm leading-6 text-muted">
                      {entry.description}
                    </span>
                  </span>
                  <span className="relative inline-flex">
                    <input
                      aria-label={entry.title}
                      checked={checked}
                      className={`relative ${moduleToggleClassName}`}
                      name="modules"
                      onChange={(event) => {
                        setVisibleKeys((current) => {
                          const next = new Set(current);
                          if (event.target.checked) {
                            next.add(key);
                          } else {
                            next.delete(key);
                          }
                          return next;
                        });
                      }}
                      type="checkbox"
                      value={key}
                    />
                  </span>
                </label>
              </div>
            </li>
          );
        })}
      </ul>

      <div
        aria-atomic="true"
        aria-live="polite"
        className="sr-only"
      >
        {announcement}
      </div>

      <div className="flex flex-col gap-3 rounded-control border border-line bg-surface-muted/50 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <p className="text-sm leading-6 text-muted">
          {t.modules.settings.dashboardPersonalizationScopeHint}
        </p>
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center">
          <button
            className={buttonClassName({ variant: "secondary" })}
            disabled={isDefaultOrder}
            onClick={handleResetOrder}
            type="button"
          >
            {t.modules.settings.dashboardPersonalizationResetOrder}
          </button>
          <SaveButton />
        </div>
      </div>
    </form>
  );
}
