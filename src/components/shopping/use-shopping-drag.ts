"use client";

import { useEffect, useEffectEvent, type RefObject } from "react";

type Point = { clientX: number; clientY: number };
type Contact = {
  source: HTMLButtonElement;
  id: string;
  start: Point;
  point: Point;
  held: boolean;
  dragging: boolean;
};

export function useShoppingDrag(
  root: RefObject<HTMLDivElement | null>,
  choose: (id: string) => void,
  move: (id: string, storeId: string | null) => void,
) {
  const onChoose = useEffectEvent(choose);
  const onMove = useEffectEvent(move);

  useEffect(() => {
    const list = root.current;
    if (!list) return;
    let contact: Contact | null = null;
    let timer = 0;
    let frame = 0;
    let target: HTMLElement | null = null;
    let suppressClick = false;
    let mouseId: number | null = null;

    function clear() {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      contact?.source.removeAttribute("data-held");
      target?.removeAttribute("data-drop-active");
      contact = null;
      target = null;
      mouseId = null;
    }

    function start(element: EventTarget | null, point: Point) {
      clear();
      suppressClick = false;
      const source = element instanceof Element ? element.closest<HTMLButtonElement>("[data-shopping-gesture]") : null;
      if (!source || source.disabled || !source.dataset.shoppingGesture) return;
      contact = { source, id: source.dataset.shoppingGesture, start: point, point, held: false, dragging: false };
      timer = window.setTimeout(() => {
        if (!contact) return;
        contact.held = true;
        suppressClick = true;
        contact.source.dataset.held = "true";
      }, 500);
    }

    function updateTarget(point: Point) {
      const under = document.elementFromPoint(point.clientX, point.clientY);
      const next = under?.closest<HTMLElement>("[data-shopping-drop]") ?? null;
      target?.removeAttribute("data-drop-active");
      target = next && list?.contains(next) ? next : null;
      if (target) target.dataset.dropActive = "true";
    }

    function scrollFrame() {
      if (!contact?.dragging) return;
      const y = contact.point.clientY;
      const speed = y < 72 ? -10 : y > window.innerHeight - 80 ? 10 : 0;
      if (speed) window.scrollBy(0, speed);
      updateTarget(contact.point);
      frame = requestAnimationFrame(scrollFrame);
    }

    function track(point: Point) {
      if (!contact) return;
      contact.point = point;
      if (Math.hypot(point.clientX - contact.start.clientX, point.clientY - contact.start.clientY) < 8) return;
      if (!contact.held) {
        suppressClick = true;
        clear();
      } else if (!contact.dragging) {
        contact.dragging = true;
        scrollFrame();
      }
    }

    function finish(point: Point) {
      if (!contact) return;
      const { id, held, dragging } = contact;
      updateTarget(point);
      const store = target?.getAttribute("data-shopping-drop");
      clear();
      if (held && !dragging) onChoose(id);
      if (dragging && store != null) onMove(id, store || null);
    }

    function down(e: PointerEvent) {
      if (e.pointerType === "touch" || e.button !== 0 || !e.isPrimary) return;
      start(e.target, e);
      mouseId = e.pointerId;
    }
    function pointerMove(e: PointerEvent) { if (mouseId === e.pointerId) track(e); }
    function up(e: PointerEvent) { if (mouseId === e.pointerId) finish(e); }
    function touchStart(e: TouchEvent) {
      if (e.touches.length === 1) start(e.target, e.touches[0]);
      else clear();
    }
    function touchMove(e: TouchEvent) {
      if (!contact || e.touches.length !== 1) return;
      if (contact.held && e.cancelable) e.preventDefault();
      track(e.touches[0]);
    }
    function touchEnd(e: TouchEvent) {
      if (contact?.held && e.cancelable) e.preventDefault();
      if (e.changedTouches.length) finish(e.changedTouches[0]);
    }
    function click(e: MouseEvent) {
      if (suppressClick && e.detail !== 0) {
        e.preventDefault();
        e.stopPropagation();
        suppressClick = false;
      }
    }
    function context(e: MouseEvent) {
      if (contact || (e.target instanceof Element && e.target.closest("[data-shopping-gesture]"))) e.preventDefault();
    }
    function escape(e: KeyboardEvent) { if (e.key === "Escape") clear(); }

    const events = new AbortController();
    const { signal } = events;
    list.addEventListener("pointerdown", down, { signal });
    window.addEventListener("pointermove", pointerMove, { signal });
    window.addEventListener("pointerup", up, { signal });
    window.addEventListener("pointercancel", clear, { signal });
    list.addEventListener("touchstart", touchStart, { signal, passive: true });
    list.addEventListener("touchmove", touchMove, { signal, passive: false });
    list.addEventListener("touchend", touchEnd, { signal, passive: false });
    list.addEventListener("touchcancel", clear, { signal });
    list.addEventListener("click", click, { signal, capture: true });
    list.addEventListener("contextmenu", context, { signal });
    window.addEventListener("blur", clear, { signal });
    window.addEventListener("keydown", escape, { signal });
    return () => { events.abort(); clear(); };
  }, [root]);
}
