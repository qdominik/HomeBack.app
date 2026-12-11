"use server";

import { revalidatePath } from "next/cache";
import { getAppContext } from "@/lib/app-context";
import { isAdultProfileRole } from "@/lib/auth/profile-role";
import { routes } from "@/lib/routes";
import { validChange, type ShoppingChange } from "@/lib/shopping/list";

export async function saveShoppingChange(change: ShoppingChange): Promise<"ok" | "changed" | "duplicate" | "failed"> {
  if (!validChange(change)) return "failed";
  const { household, profile, supabase } = await getAppContext();
  if (!household || profile?.status !== "aktywny"
    || !(profile.rola === "admin" || isAdultProfileRole(profile.rola))) return "failed";

  let result: "ok" | "changed" = "ok";
  switch (change.kind) {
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
  if (change.kind === "add" || change.kind === "purchase") revalidatePath(routes.dashboard);
  revalidatePath(routes.shoppingList);
  return result;
}
