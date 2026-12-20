import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { AppLayout } from "../layouts/AppLayout";
import { LoginPage } from "../pages/LoginPage";
import { NotFoundPage } from "../pages/NotFoundPage";
import { RegisterPage } from "../pages/RegisterPage";

const UsersPage = lazy(() =>
  import("../pages/UsersPage").then((module) => ({
    default: module.UsersPage,
  })),
);

const PromotionRequestsPage = lazy(() =>
  import("../pages/PromotionRequestsPage").then((module) => ({
    default: module.PromotionRequestsPage,
  })),
);

const DashboardPage = lazy(() =>
  import("../pages/DashboardPage").then((module) => ({
    default: module.DashboardPage,
  })),
);

const ProductsPage = lazy(() =>
  import("../pages/ProductsPage").then((module) => ({
    default: module.ProductsPage,
  })),
);

const OrdersPage = lazy(() =>
  import("../pages/OrdersPage").then((module) => ({
    default: module.OrdersPage,
  })),
);

const AnalyticsPage = lazy(() =>
  import("../pages/AnalyticsPage").then((module) => ({
    default: module.AnalyticsPage,
  })),
);

const SettingsPage = lazy(() =>
  import("../pages/SettingsPage").then((module) => ({
    default: module.SettingsPage,
  })),
);

function PageLoading() {
  return (
    <div
      className="flex min-h-40 items-center justify-center"
      role="status"
      aria-live="polite"
    >
      Loading page...
    </div>
  );
}

function SessionLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <section
        className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center shadow-sm"
        role="status"
        aria-live="polite"
      >
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 8h14l1 13H4L5 8Z" />
            <path d="M9 8V6a3 3 0 0 1 6 0v2" />
          </svg>
        </div>

        <h1 className="text-xl font-semibold text-slate-900">
          E-Commerce Admin Dashboard
        </h1>

        <p className="mt-3 text-lg font-medium text-slate-800">
          Getting things ready...
        </p>

        <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-slate-500">
          We're checking your session and connecting to the server. This may
          take a little longer after a period of inactivity.
        </p>

        <div className="mt-6 flex items-center justify-center gap-3 text-sm text-slate-500">
          <span
            className="h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600"
            aria-hidden="true"
          />
          Just a moment...
        </div>
      </section>
    </main>
  );
}

function ProtectedRoute() {
  const { isAuthenticated, isInitializing, user } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return <SessionLoading />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (location.pathname === "/users" && user?.role !== "ADMIN") {
    return <Navigate to="/" replace />;
  }

  return <AppLayout />;
}

export const routeConfig = [
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/register",
    element: <RegisterPage />,
  },
  {
    path: "/",
    element: <ProtectedRoute />,
    errorElement: <NotFoundPage />,
    children: [
      {
        index: true,
        element: (
          <Suspense fallback={<PageLoading />}>
            <DashboardPage />
          </Suspense>
        ),
      },
      {
        path: "products",
        element: (
          <Suspense fallback={<PageLoading />}>
            <ProductsPage />
          </Suspense>
        ),
      },
      {
        path: "orders",
        element: (
          <Suspense fallback={<PageLoading />}>
            <OrdersPage />
          </Suspense>
        ),
      },
      {
        path: "analytics",
        element: (
          <Suspense fallback={<PageLoading />}>
            <AnalyticsPage />
          </Suspense>
        ),
      },

      {
        path: "promotion-requests",
        element: (
          <Suspense fallback={<PageLoading />}>
            <PromotionRequestsPage />
          </Suspense>
        ),
      },

      {
        path: "users",
        element: (
          <Suspense fallback={<PageLoading />}>
            <UsersPage />
          </Suspense>
        ),
      },
      {
        path: "settings",
        element: (
          <Suspense fallback={<PageLoading />}>
            <SettingsPage />
          </Suspense>
        ),
      },
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
];

export const router = createBrowserRouter(routeConfig, {
  basename: import.meta.env.BASE_URL,
});
