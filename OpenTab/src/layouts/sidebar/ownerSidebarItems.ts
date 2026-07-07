import { routes } from "../../app/routes";

export type SidebarItemConfig = {
  label: string;
  icon: string;
  path?: string;
  badge?: string;
  danger?: boolean;
};

export type SidebarSectionConfig = {
  label: string;
  items: SidebarItemConfig[];
};

export const ownerSidebarSections: SidebarSectionConfig[] = [
  {
    label: "Pregled",
    items: [
      {
        label: "Analitički dashboard",
        icon: "◫",
        path: routes.owner.analytics,
      },
    ],
  },
  {
    label: "Meni",
    items: [
      {
        label: "Upravljanje menijem",
        icon: "≡",
        path: routes.owner.menu,
      },
      {
        label: "Kategorije",
        icon: "☷",
        path: `${routes.owner.menu}?modal=categories`,
      },
    ],
  },
  {
    label: "Prostor",
    items: [
      {
        label: "Mapa lokala",
        icon: "⊞",
        path: routes.owner.venueMap,
      },
      {
        label: "Sektori",
        icon: "☷",
        path: `${routes.owner.venueMap}?modal=sectors`,
      },
    ],
  },
  {
    label: "Osoblje",
    items: [
      {
        label: "Upravljanje osobljem",
        icon: "◎",
        path: routes.owner.staff,
        badge: "5",
      },
      {
        label: "Uloge",
        icon: "◈",
        path: `${routes.owner.staff}?modal=roles`,
      },
    ],
  },
];