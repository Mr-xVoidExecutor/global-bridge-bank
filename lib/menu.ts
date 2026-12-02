// Dashboard menu. Items with soon:true show a "Soon" badge until their backend is built.
export type MenuItem = { href: string; label: string; icon: string; soon?: boolean };
export type MenuSection = { title: string; tone: string; items: MenuItem[] };

export const MENU: MenuSection[] = [
  { title: "Banking", tone: "#0A4FA8", items: [
    { href: "/dashboard/accounts", label: "Account details", icon: "bank" },
    { href: "/dashboard/rates", label: "Exchange rates", icon: "globe" },
    { href: "/dashboard/statement", label: "Statement", icon: "file" },
  ] },
  { title: "Transactions", tone: "#0B86CC", items: [
    { href: "/dashboard/transfer", label: "Send money", icon: "send" },
    { href: "/dashboard/internal", label: "Between my accounts", icon: "swap" },
    { href: "/dashboard/beneficiaries", label: "Beneficiaries", icon: "users" },
    { href: "/dashboard/add-money", label: "Add money", icon: "plus", soon: true },
    { href: "/dashboard/scheduled", label: "Scheduled", icon: "clock", soon: true },
  ] },
  { title: "Payments", tone: "#C9962B", items: [
    { href: "/dashboard/bills", label: "Pay bills", icon: "bolt", soon: true },
    { href: "/dashboard/recharge", label: "Mobile recharge", icon: "phone", soon: true },
  ] },
  { title: "Services", tone: "#262680", items: [
    { href: "/dashboard/loans", label: "Loans & FDR", icon: "pie" },
    { href: "/dashboard/cards", label: "Cards", icon: "card" },
    { href: "/dashboard/notifications", label: "Notifications", icon: "bell" },
    { href: "/dashboard/support", label: "Support", icon: "help" },
  ] },
  { title: "My account", tone: "#5B6776", items: [
    { href: "/dashboard/profile", label: "Profile & KYC", icon: "user" },
    { href: "/dashboard/settings", label: "PIN & settings", icon: "gear" },
  ] },
];

export const ALL_ITEMS: MenuItem[] = MENU.flatMap((s) => s.items);
