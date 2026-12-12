"use server";

import { revalidatePath } from "next/cache";
import { getAppContext } from "@/lib/app-context";
import { isAdultProfileRole } from "@/lib/auth/profile-role";
import { dictionaries } from "@/lib/i18n";
import { routes } from "@/lib/routes";
import { validChange, type ShoppingChange } from "@/lib/shopping/list";

type SaveResult = "ok" | "changed" | "duplicate" | "failed" | "reserved" | { storeId: string };

export async function saveShoppingChange(change: ShoppingChange): Promise<SaveResult> {
  if (!validChange(change)) return "failed";
  const { household, profile, supabase } = await getAppContext();
  if (!household || profile?.status !== "aktywny"
    || !(profile.rola === "admin" || isAdultProfileRole(profile.rola))) return "failed";

  if (change.kind === "store" || change.kind === "nameList" || change.kind === "renameStore") {
    const name = change.name.trim().toLowerCase();
    if (Object.values(dictionaries).some(d => d.shopping.unassigned.toLowerCase() === name)) return "reserved";
  }

  let result: SaveResult = "ok";
  switch (change.kind) {
    case "nameList": {
      const { data, error } = await supabase.rpc("name_shopping_list", {
        item_ids: change.ids, list_name: change.name.trim(), existing_id: change.existingId,
      });
      if (error?.code === "23505") {
        revalidatePath(routes.shoppingList);
        return "duplicate";
      }
      if (error?.code === "P0002") result = "changed";
      else if (error || !data) return "failed";
      else result = { storeId: data };
      break;
    }
    case "renameStore": {
      const { data, error } = await supabase.from("shopping_store").update({ name: change.name.trim() })
        .eq("household_id", household.id).eq("id", change.id).eq("name", change.previous).select("id").maybeSingle();
      if (error) return error.code === "23505" ? "duplicate" : "failed";
      if (!data) result = "changed";
      break;
    }
    case "store":
    case "add": {
      const row = { id: change.id, household_id: household.id, name: change.name.trim() };
      const table = change.kind === "store" ? "shopping_store" : "shopping_item";
      const { error } = change.kind === "store"
        ? await supabase.from("shopping_store").insert(row)
        : await supabase.from("shopping_item").insert({ ...row, store_id: change.storeId });
      if (error) {
        if (error.code !== "23505") return "failed";
        // An acknowledgement may be lost after the insert commits. The same request ID is safe to retry.
        const { data } = await supabase.from(table).select("id").eq("household_id", household.id)
          .eq("id", row.id).maybeSingle();
        if (!data) return change.kind === "store" ? "duplicate" : "failed";
      }
      break;
    }
    case "delete": {
      // Only remove the product as it appeared in the confirmation dialog.
      const { data, error } = await supabase.from("shopping_item").delete()
        .eq("household_id", household.id).eq("id", change.id)
        .eq("name", change.name).eq("purchased", change.purchased).select("id").maybeSingle();
      if (error) return "failed";
      if (!data) result = "changed";
      break;
    }
    case "purchase":
    case "rename": {
      const patch = change.kind === "purchase" ? { purchased: change.purchased } : { name: change.name.trim() };
      const { data, error } = await supabase.from("shopping_item").update(patch)
        .eq("household_id", household.id).eq("id", change.id).select("id").maybeSingle();
      if (error) return "failed";
      if (!data) result = "changed";
      break;
    }
    case "move": {
      const { data, error } = await supabase.rpc("move_shopping_items", {
        item_ids: change.ids, destination: change.storeId,
      });
      if (error) return "failed";
      if (data !== change.ids.length) result = "changed";
      break;
    }
  }
  if (change.kind === "add" || change.kind === "purchase" || change.kind === "delete") revalidatePath(routes.dashboard);
  revalidatePath(routes.shoppingList);
  return result;
}
