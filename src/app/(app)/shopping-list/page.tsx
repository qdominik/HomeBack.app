import Link from "next/link";
import { redirect } from "next/navigation";
import { ModulePage } from "@/components/module-page";
import { ShoppingListView } from "@/components/shopping/shopping-list";
import { getAppContext } from "@/lib/app-context";
import { isAdultProfileRole } from "@/lib/auth/profile-role";
import { t } from "@/lib/i18n";
import { routes } from "@/lib/routes";

export default async function ShoppingListPage() {
  const { userId, household, profile, supabase } = await getAppContext();
  if (!userId) redirect(routes.login);
  if (!household || profile?.status !== "aktywny" || !(profile.rola === "admin" || isAdultProfileRole(profile.rola))) {
    redirect(routes.dashboard);
  }
  const { data, error } = await supabase.rpc("read_shopping_list");
  return (
    <ModulePage title={t.dashboardModules.shoppingList.title}>
      {error || !data ? (
        <div role="alert" className="space-y-2 text-sm">
          <p>{t.shopping.readError}</p>
          <Link className="underline" href={routes.shoppingList}>{t.shopping.retry}</Link>
        </div>
      ) : <ShoppingListView key={household.id} list={data} />}
    </ModulePage>
  );
}
