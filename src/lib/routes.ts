export const routes = {
  dashboard: "/dashboard",
  shoppingList: "/shopping-list",
  items: "/items",
  home: "/home",
  family: "/family",
  documents: "/documents",
  categories: "/categories",
  settings: "/settings",
  login: "/login",
  register: "/register",
  invitationAccept: "/invite/accept",
} as const;

export type AppRoute = (typeof routes)[keyof typeof routes];
