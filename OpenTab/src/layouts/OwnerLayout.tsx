import { Outlet } from "react-router-dom";
import { Sidebar } from "./sidebar/Sidebar";
import { ownerSidebarSections } from "./sidebar/ownerSidebarItems";

export function OwnerLayout() {
  return (
    <div className="app">
      <Sidebar
        roleLabel="Vlasnik"
        profile={{
          initials: "BT",
          name: "Boško Trifunović",
          meta: "Administrator · Kafana Central",
        }}
        sections={ownerSidebarSections}
      />

      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}