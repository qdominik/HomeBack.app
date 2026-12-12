export type ShoppingStore = { id: string; name: string };
export type ShoppingItem = ShoppingStore & { store_id: string | null; purchased: boolean };
export type ShoppingList = { stores: ShoppingStore[]; items: ShoppingItem[] };

export type ShoppingChange =
  | { kind: "store"; id: string; name: string }
  | { kind: "nameList"; ids: string[]; name: string; existingId: string | null }
  | { kind: "renameStore"; id: string; name: string; previous: string }
  | { kind: "add"; id: string; name: string; storeId: string | null }
  | { kind: "delete"; id: string; name: string; purchased: boolean }
  | { kind: "purchase"; id: string; purchased: boolean }
  | { kind: "rename"; id: string; name: string }
  | { kind: "move"; ids: string[]; storeId: string | null };

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function validId(id: unknown): id is string {
  return typeof id === "string" && uuid.test(id);
}
function validName(name: unknown, limit: number): name is string {
  return typeof name === "string" && !!name.trim() && name.trim().length <= limit;
}
function validIds(ids: unknown): ids is string[] {
  return Array.isArray(ids) && ids.length > 0 && ids.every(validId) && new Set(ids).size === ids.length;
}
export function validChange(change: ShoppingChange): boolean {
  if (!change || typeof change !== "object") return false;
  switch (change.kind) {
    case "nameList": return validName(change.name, 80) && validIds(change.ids)
      && (change.existingId === null || validId(change.existingId));
    case "renameStore": return validId(change.id) && validName(change.name, 80) && validName(change.previous, 80);
    case "store": return validId(change.id) && validName(change.name, 80);
    case "add": return validId(change.id) && validName(change.name, 160)
      && (change.storeId === null || validId(change.storeId));
    case "delete": return validId(change.id) && validName(change.name, 160) && typeof change.purchased === "boolean";
    case "purchase": return validId(change.id) && typeof change.purchased === "boolean";
    case "rename": return validId(change.id) && validName(change.name, 160);
    case "move": return validIds(change.ids)
      && (change.storeId === null || validId(change.storeId));
    default: return false;
  }
}
