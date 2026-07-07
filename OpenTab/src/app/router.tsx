import { createBrowserRouter, Navigate } from "react-router-dom";
import { OwnerLayout } from "../layouts/OwnerLayout";
import { AnalyticsDashboardPage } from "../pages/owner/AnalyticsDashboardPage";
import { MenuPage } from "../pages/owner/MenuPage";
import { StaffDetailsPage } from "../pages/owner/StaffDetailsPage";
import { StaffPage } from "../pages/owner/StaffPage";
import { VenueMapPage } from "../pages/owner/VenueMapPage";
import { routes } from "./routes";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to={routes.owner.menu} replace />,
  },
  {
    path: "/owner",
    element: <OwnerLayout />,
    children: [
      {
        index: true,
        element: <Navigate to={routes.owner.menu} replace />,
      },
      {
        path: "analytics",
        element: <AnalyticsDashboardPage />,
      },
      {
        path: "menu",
        element: <MenuPage />,
      },
      {
        path: "staff",
        element: <StaffPage />,
      },
      {
        path: "staff/:workerId",
        element: <StaffDetailsPage />,
      },
      {
        path: "venue-map",
        element: <VenueMapPage />,
      },
    ],
  },
  {
    path: "*",
    element: <Navigate to={routes.owner.menu} replace />,
  },
]);