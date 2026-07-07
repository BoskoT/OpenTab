import { createBrowserRouter } from "react-router";
import Root from "./Root";
import Home from "./Home";
import Shop from "./Shop";
import Memberships from "./Memberships";
import Classes from "./Classes";
import Profile from "./Profile";
import ClassDetails from "./ClassDetails";
import Notifications from "./Notifications";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Home },
      { path: "shop", Component: Shop },
      { path: "memberships", Component: Memberships },
      { path: "classes", Component: Classes },
      { path: "classes/:id", Component: ClassDetails },
      { path: "profile", Component: Profile },
      { path: "notifications", Component: Notifications },
    ],
  },
]);