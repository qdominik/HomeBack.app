import { useState } from "react";
import { XIcon } from "@phosphor-icons/react/dist/ssr/X";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { t } from "@/lib/i18n";
import type { ShoppingChange, ShoppingItem, ShoppingStore } from "@/lib/shopping/list";

const copy = t.shopping;

export type ShoppingGroup = ShoppingStore & { items: ShoppingItem[] };

export function ShoppingGroupName({ group, stores, pending, cancel, submit }: {
  group: ShoppingGroup;
  stores: ShoppingStore[];
  pending: boolean;
  cancel: () => void;
  submit: (change: Extract<ShoppingChange, { kind: "nameList" | "renameStore" }>) => void;
}) {
  const [draft, setDraft] = useState(group.id ? group.name : "");
  const name = draft.trim();
  const match = !group.id && name
    ? stores.find(store => store.name.toLowerCase() === name.toLowerCase())
    : undefined;
  const disabled = pending || !name || (!!group.id && name === group.name);

  return (
    <form className="space-y-1 p-2" onKeyDown={event => {
      if (event.key === "Escape" && !pending) cancel();
    }} onSubmit={event => {
      event.preventDefault();
      if (disabled) return;
      if (group.id) {
        submit({ kind: "renameStore", id: group.id, name, previous: group.name });
      } else {
        submit({ kind: "nameList", ids: group.items.map(item => item.id),
          name: match?.name ?? name, existingId: match?.id ?? null });
      }
    }}>
      <div className="flex items-center gap-1">
        <Input autoFocus autoComplete="off" maxLength={80} required enterKeyHint="done"
          className="min-w-0 flex-1" aria-label={copy.listName} placeholder={copy.nameExample}
          value={draft} disabled={pending} onChange={event => setDraft(event.target.value)}
          onFocus={event => event.currentTarget.select()} />
        <Button type="submit" disabled={disabled}>{match ? copy.combine : copy.save}</Button>
        <Button size="icon" variant="ghost" aria-label={copy.cancel} disabled={pending} onClick={cancel}>
          <XIcon size={18} aria-hidden="true" />
        </Button>
      </div>
      {match && <p role="status" className="break-words px-1 text-sm text-muted">
        {copy.combineHint} <strong>{match.name}</strong>.
      </p>}
    </form>
  );
}
