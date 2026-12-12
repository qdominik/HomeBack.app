"use client";

import { ListPlusIcon } from "@phosphor-icons/react/dist/ssr/ListPlus";
import { CheckSquareIcon } from "@phosphor-icons/react/dist/ssr/CheckSquare";
import { FolderOpenIcon } from "@phosphor-icons/react/dist/ssr/FolderOpen";
import { XIcon } from "@phosphor-icons/react/dist/ssr/X";
import { CaretUpIcon } from "@phosphor-icons/react/dist/ssr/CaretUp";
import { CaretDownIcon } from "@phosphor-icons/react/dist/ssr/CaretDown";
import { TrashIcon } from "@phosphor-icons/react/dist/ssr/Trash";
import { PencilSimpleLineIcon } from "@phosphor-icons/react/dist/ssr/PencilSimpleLine";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { saveShoppingChange } from "@/app/(app)/shopping-list/actions";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { t } from "@/lib/i18n";
import type { ShoppingChange, ShoppingItem, ShoppingList } from "@/lib/shopping/list";
import { ShoppingGroupName, type ShoppingGroup } from "./shopping-group-name";
import { ShoppingNameForm } from "./shopping-name-form";
import { useShoppingDrag } from "./use-shopping-drag";
import "./shopping.css";

const copy = t.shopping;
type Panel =
  | { kind: "store" }
  | { kind: "move"; ids: string[] }
  | { kind: "options" | "rename" | "delete"; item: ShoppingItem };

export function ShoppingListView({ list }: { list: ShoppingList }) {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const focusGroup = useRef<string | null>(null);
  const exclusiveWrite = useRef(false);
  const purchases = useRef(new Set<string>());
  const [lockedItems, setLockedItems] = useState<ReadonlySet<string>>(new Set());
  const [pending, startTransition] = useTransition();
  const [panel, setPanel] = useState<Panel | null>(null);
  // Snapshot the items at the start of editing, so newer entries stay unassigned.
  const [editing, setEditing] = useState<ShoppingGroup | null>(null);
  const [scope, setScope] = useState<string | null>(null);
  const [selecting, setSelecting] = useState(false);
  const [selection, setSelection] = useState<string[]>([]);
  const [fold, setFold] = useState<Record<string, boolean>>({});
  const [foldNew, setFoldNew] = useState(false);
  const [showPurchased, setShowPurchased] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [undoId, setUndoId] = useState<string | null>(null);

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible" && !exclusiveWrite.current && !purchases.current.size) router.refresh();
    };
    const timer = window.setInterval(refresh, 15000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [router]);

  useEffect(() => {
    if (panel && !dialog.current?.open) dialog.current?.showModal();
    if (!panel && dialog.current?.open) dialog.current.close();
  }, [panel]);

  useEffect(() => {
    if (pending || editing || focusGroup.current === null) return;
    const target = root.current?.querySelector<HTMLButtonElement>(`[data-shopping-name="${focusGroup.current}"]`);
    focusGroup.current = null;
    target?.focus();
  }, [editing, pending]);

  const items = list.items.filter(item => !scope || item.store_id === scope);
  const active = items.filter(item => !item.purchased);
  const purchased = items.filter(item => item.purchased);
  const ids = active.filter(item => selection.includes(item.id)).map(item => item.id);
  // A product bought by another member must leave this selection, even if it is restored later.
  if (ids.length !== selection.length) setSelection(ids);
  const stores = [{ id: "", name: copy.unassigned }, ...list.stores];
  const groups = stores.filter(store => !scope || store.id === scope)
    .map(store => ({ ...store, items: active.filter(item => (item.store_id ?? "") === store.id) }))
    .filter(group => scope || group.items.length || (group.id && !purchased.some(item => item.store_id === group.id)));
  if (editing && !groups.some(group => group.id === editing.id)) setEditing(null);
  if (selecting && !active.length) setSelecting(false);
  const folded = (id: string) => fold[id] ?? foldNew;
  const allFolded = groups.length > 0 && groups.every(group => folded(group.id));

  function setGroupFold(id: string) {
    const next = Object.fromEntries(groups.map(group => [group.id, folded(group.id)]));
    next[id] = !next[id];
    setFold({ ...fold, ...next });
    setFoldNew(Object.values(next).some(Boolean));
  }
  function finishSelection() { setSelection([]); setSelecting(false); }
  function changeScope(next: string | null) {
    setScope(next);
    setEditing(null);
    finishSelection();
    setShowPurchased(false);
  }
  function openPanel(next: Panel) { setError(""); setPanel(next); }
  function toggleIds(groupIds: string[]) {
    const selected = new Set(ids);
    const remove = groupIds.every(id => selected.has(id));
    for (const id of groupIds) {
      if (remove) selected.delete(id);
      else selected.add(id);
    }
    setSelection([...selected]);
  }
  function save(change: ShoppingChange, success: string, done?: (storeId?: string) => void) {
    if (exclusiveWrite.current) return;
    if (change.kind === "purchase") {
      if (purchases.current.has(change.id)) return;
      purchases.current.add(change.id);
      setLockedItems(new Set(purchases.current));
    } else {
      if (purchases.current.size) return;
      exclusiveWrite.current = true;
    }
    setError("");
    startTransition(async () => {
      try {
        const result = await saveShoppingChange(change);
        if (result === "failed" || result === "duplicate" || result === "reserved") {
          setError(copy[result]);
          return;
        }
        setNotice(result === "changed" ? copy.changed : success);
        setUndoId(result === "ok" && change.kind === "purchase" && change.purchased ? change.id : null);
        done?.(typeof result === "object" ? result.storeId : undefined);
      } catch {
        setError(copy.failed);
      } finally {
        if (change.kind === "purchase") {
          purchases.current.delete(change.id);
          setLockedItems(new Set(purchases.current));
        } else {
          exclusiveWrite.current = false;
        }
      }
    });
  }
  function closeNameEditor(id: string) {
    focusGroup.current = id;
    setError("");
    setEditing(null);
  }
  function move(itemIds: string[], storeId: string | null) {
    save({ kind: "move", ids: itemIds, storeId }, copy.moved, () => {
      setPanel(null);
      finishSelection();
    });
  }
  useShoppingDrag(root, id => openPanel({ kind: "move", ids: [id] }), (id, store) => move([id], store));

  const storeName = list.stores.find(store => store.id === scope)?.name;
  const SelectIcon = selecting ? XIcon : CheckSquareIcon;
  const selectLabel = selecting ? copy.cancel : copy.select;
  const panelTitle = panel?.kind === "store" ? copy.addStore : panel?.kind === "move" ? copy.choose
    : panel && "item" in panel ? panel.item.name : "";
  return (
    <div ref={root} className="shopping-list max-w-2xl space-y-4">
      {scope && <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold">{storeName}</h2>
        <Button variant="ghost" onClick={() => changeScope(null)}>{copy.allStores}</Button>
      </div>}
      <ShoppingNameForm key={scope ?? "all"} label={copy.product} submitLabel={copy.add} limit={160} disabled={pending}
        submit={(name, id, done) => save({ kind: "add", id, name, storeId: scope }, copy.added, done)} />
      <div className="shopping-toolbar flex flex-wrap items-center gap-2">
        {!scope && <Button className="shopping-toolbar-action" variant="secondary" aria-label={copy.addStore} title={copy.addStore} onClick={() => openPanel({ kind: "store" })}>
          <ListPlusIcon size={22} aria-hidden="true" /><span className="shopping-toolbar-desktop-label">{copy.addStore}</span><span className="shopping-toolbar-mobile-label" aria-hidden="true">{copy.addStoreShort}</span>
        </Button>}
        {active.length > 0 && <>
          <Button className="shopping-toolbar-action" variant="secondary" title={selectLabel} aria-pressed={selecting} onClick={() => { setEditing(null); setSelecting(!selecting); setSelection([]); }}>
            <SelectIcon size={22} aria-hidden="true" /><span>{selectLabel}</span>
          </Button>
          <Button className="shopping-toolbar-action" variant="secondary" title={copy.organize} disabled={pending || (selecting && !ids.length)}
            onClick={() => { setEditing(null); if (ids.length) openPanel({ kind: "move", ids }); else setSelecting(true); }}>
            <FolderOpenIcon size={22} aria-hidden="true" /><span>{copy.organize}</span>
          </Button>
        </>}
        {groups.length > 0 && <Button className="shopping-toolbar-fold" variant="ghost" size="icon" aria-label={allFolded ? copy.expandAll : copy.collapseAll}
          onClick={() => { setFold({}); setFoldNew(!allFolded); }}>{allFolded ? <CaretDownIcon size={20} aria-hidden="true" /> : <CaretUpIcon size={20} aria-hidden="true" />}</Button>}
      </div>
      {selecting && <div className="flex items-center gap-3 text-sm">
        <Button variant="ghost" onClick={() => toggleIds(active.map(item => item.id))}>
          {ids.length > 0 && ids.length === active.length ? copy.clear : copy.selectAll}
        </Button>
        <span>{copy.selected} · {ids.length}</span>
      </div>}
      {!panel && error && <p role="alert" className="ui-status-danger rounded-control p-2">{error}</p>}
      <div aria-live="polite" className="flex items-center gap-2 text-sm text-muted empty:hidden">
        {notice}
        {undoId && list.items.some(item => item.id === undoId && item.purchased) &&
          <Button variant="ghost" disabled={pending} onClick={() => save({ kind: "purchase", id: undoId, purchased: false }, copy.restored)}>{copy.undo}</Button>}
      </div>

      {groups.map(group => (
        <section key={group.id} data-shopping-drop={group.id} aria-label={group.name}
          className="rounded-control border border-line bg-surface">
          {editing?.id === group.id ? (
            <ShoppingGroupName group={editing} stores={list.stores} pending={pending}
              cancel={() => closeNameEditor(group.id)}
              submit={change => save(change, change.kind === "nameList" && change.existingId ? copy.moved : copy.updated,
                storeId => {
                  if (storeId) setFold(previous => ({ ...previous, [storeId]: false }));
                  closeNameEditor(storeId ?? group.id);
                })} />
          ) : (
            <div className="flex items-center gap-1 px-2">
              {selecting && group.items.length > 0 && <input type="checkbox" className="size-5"
                aria-label={copy.selectGroup + " · " + group.name}
                checked={group.items.every(item => ids.includes(item.id))}
                onChange={() => toggleIds(group.items.map(item => item.id))} />}
              <button type="button" className="flex min-h-11 min-w-0 flex-1 items-center gap-2 px-2 text-left font-semibold"
                onClick={() => setGroupFold(group.id)} aria-expanded={!folded(group.id)}>
                <span aria-hidden="true">{folded(group.id) ? "▸" : "▾"}</span>
                <span className="break-all">{group.name}</span> <span className="text-sm text-muted">{group.items.length}</span>
              </button>
              {!selecting && <Button variant="ghost" size={group.id ? "icon" : "default"} disabled={pending}
                aria-label={group.id ? copy.edit + " · " + group.name : copy.nameList}
                data-shopping-name={group.id} title={group.id ? copy.edit : copy.nameList}
                className="shrink-0" onClick={() => { setError(""); setEditing(group); }}>
                <PencilSimpleLineIcon size={18} aria-hidden="true" className={group.id ? undefined : "max-[360px]:hidden"} />
                {!group.id && copy.nameList}
              </Button>}
              {group.id && !scope && <Button variant="ghost" size="icon" aria-label={copy.enterStore + " · " + group.name}
                onClick={() => changeScope(group.id)}>↗</Button>}
            </div>
          )}
          {!folded(group.id) && <ul>
            {group.items.map(item => (
              <li className="flex items-center border-t border-line px-2" key={item.id}>
                <button type="button" disabled={lockedItems.has(item.id) || (pending && !lockedItems.size)} data-shopping-gesture={selecting ? undefined : item.id}
                  className="flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-control px-2 text-left"
                  aria-label={(selecting ? copy.select : copy.buy) + " · " + item.name}
                  aria-pressed={selecting ? ids.includes(item.id) : undefined}
                  onClick={() => selecting ? toggleIds([item.id]) : save({ kind: "purchase", id: item.id, purchased: true }, copy.bought + " · " + item.name)}>
                  <span aria-hidden="true" className={selecting ? "text-accent-text" : "text-muted"}>
                    {selecting ? ids.includes(item.id) ? "☑" : "☐" : "○"}
                  </span>
                  <span className="break-all">{item.name}</span>
                </button>
                {!selecting && <Button disabled={pending} variant="ghost" size="icon" aria-label={copy.options + " · " + item.name}
                  onClick={() => openPanel({ kind: "options", item })}>⋯</Button>}
              </li>
            ))}
          </ul>}
        </section>
      ))}
      {!scope && active.length > 0 && !groups.some(group => !group.id) && (
        <div data-shopping-drop="" className="shopping-empty-drop rounded-control border border-line bg-surface px-4 py-3 font-semibold">
          {copy.unassigned}
        </div>
      )}
      {purchased.length > 0 && <section className="rounded-control border border-line bg-surface-muted">
        <button type="button" className="flex min-h-11 w-full items-center gap-2 px-4 text-left font-semibold" aria-expanded={showPurchased}
          onClick={() => setShowPurchased(!showPurchased)}>
          <span aria-hidden="true">{showPurchased ? "▾" : "▸"}</span>
          {copy.purchased} · {purchased.length}
        </button>
        {showPurchased && <ul>{purchased.map(item => <li key={item.id} className="flex items-center gap-1 border-t border-line pl-4 pr-1">
          <span className="min-w-0 flex-1 break-all text-muted line-through">{item.name}</span>
          <Button disabled={pending} variant="ghost" aria-label={copy.restore + " · " + item.name}
            onClick={() => save({ kind: "purchase", id: item.id, purchased: false }, copy.restored)}>{copy.restore}</Button>
          <Button variant="ghost" size="icon" disabled={pending} title={copy.deleteProduct}
            aria-label={copy.deleteProduct + " · " + item.name} onClick={() => openPanel({ kind: "delete", item })}>
            <TrashIcon size={20} aria-hidden="true" />
          </Button>
        </li>)}</ul>}
      </section>}

      <Dialog ref={dialog} aria-labelledby="shopping-panel-title" onCancel={event => { if (pending) event.preventDefault(); else setPanel(null); }}
        className="ui-dialog-body">
        {panel && <div className="space-y-4">
          <h2 id="shopping-panel-title" className="ui-dialog-title break-all">{panelTitle}</h2>
          {panel.kind === "store" && <ShoppingNameForm label={copy.storeName} submitLabel={copy.add} limit={80} disabled={pending}
            submit={(name, id) => save({ kind: "store", id, name }, copy.storeAdded, () => {
              setFold({ ...fold, [id]: allFolded });
              setPanel(null);
            })} />}
          {panel.kind === "move" && <div className="grid gap-2">{stores.map(store =>
            <Button key={store.id} variant="secondary" disabled={pending} onClick={() => move(panel.ids, store.id || null)}>
              {store.name}
            </Button>)}</div>}
          {panel.kind === "options" && <div className="grid gap-2">
            <Button variant="secondary" onClick={() => openPanel({ kind: "move", ids: [panel.item.id] })}>{copy.move}</Button>
            <Button variant="secondary" onClick={() => openPanel({ kind: "rename", item: panel.item })}>{copy.edit}</Button>
            <Button variant="secondary" onClick={() => openPanel({ kind: "delete", item: panel.item })}>{copy.deleteProduct}</Button>
          </div>}
          {panel.kind === "delete" && <>
            <p>{copy.confirmDelete}</p>
            <Button variant="danger" disabled={pending} onClick={() => save({
              kind: "delete", id: panel.item.id, name: panel.item.name, purchased: panel.item.purchased,
            }, copy.deleted, () => setPanel(null))}>{copy.deleteProduct}</Button>
          </>}
          {panel.kind === "rename" && <ShoppingNameForm label={copy.product} submitLabel={copy.save} initialValue={panel.item.name}
            limit={160} disabled={pending} submit={name => save({ kind: "rename", id: panel.item.id, name }, copy.updated, () => setPanel(null))} />}
          {error && <p role="alert" className="ui-status-danger p-2">{error}</p>}
          <Button variant="ghost" disabled={pending} onClick={() => setPanel(null)}>{copy.cancel}</Button>
        </div>}
      </Dialog>
    </div>
  );
}
