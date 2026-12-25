import { Suspense, lazy } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import RequireAuth from "../shared/components/RequireAuth";
import MainLayout from "app/shared/layouts/MainLayout";
import IssueReturnPage from "app/features/issue-return/pages/IssueReturnPage";

const RequestsPage = lazy(() => import("../features/requests/RequestsPage"));
const ReportsPage = lazy(() => import("../features/reports/ReportsPage"));
const SettingsPage = lazy(() => import("../features/settings/SettingsPage"));
const MasterEntryPage = lazy(() => import("../features/directory/MasterEntryPage"));
const DirectoryPage = lazy(() => import("../features/directory/DirectoryPage"));
const UsersPage = lazy(() => import("../auth/pages/UsersPage"));
const AccountPage = lazy(() => import("../auth/pages/AccountPage"));
const DashboardPage = lazy(() => import("../dashboard/pages/DashboardPage"));
const LoginPage = lazy(() => import("../auth/pages/LoginPage"));
const NotFoundPage = lazy(() => import("../shared/pages/NotFoundPage"));
const BooksListPage = lazy(() => import("../features/books/pages/BooksListPage"));
const BookImportPage = lazy(() => import("../features/books/pages/BookImportPage"));
const BookStockPage = lazy(() => import("../features/books/pages/BookStockPage"));
const BookDetailsPage = lazy(() => import("../features/books/pages/BookDetailsPage"));
const BookCreatePage = lazy(() => import("../features/books/pages/CreateBookPage"));

function QueryPage({ component: Page }) {
    const { search } = useLocation();
    return <Page key={search} />;
}

export default function AppRoutes() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <Routes>
                {/* Public Routes */}
                <Route path="/login" element={<LoginPage />} />

                {/* Protected Routes */}
                <Route element={<RequireAuth />}>
                    <Route element={<MainLayout />}>
                        <Route path="/" element={<Navigate to="/dashboard" replace />} />
                        <Route path="/dashboard" element={<DashboardPage />} />
                        <Route path="/requests" element={<QueryPage component={RequestsPage} />} />
                        <Route path="/reports" element={<QueryPage component={ReportsPage} />} />
                        <Route path="/settings" element={<SettingsPage />} />
                        <Route path="/master-entry" element={<MasterEntryPage />} />
                        <Route path="/directory" element={<QueryPage component={DirectoryPage} />} />
                        <Route path="/users" element={<UsersPage />} />
                        <Route path="/account" element={<AccountPage />} />
                        <Route path="/books">
                            <Route index element={<BooksListPage />} /> {/* /books */}
                            <Route path="create" element={<BookCreatePage />} /> {/* /books/create */}
                            <Route path="stock" element={<QueryPage component={BookStockPage} />} />
                            <Route path="import" element={<BookImportPage />} />
                            <Route path=":id" element={<BookDetailsPage />} />
                            <Route path=":id/edit" element={<BookCreatePage />} />
                        </Route>
                        <Route path="/issue-return" element={<IssueReturnPage />} />
                    </Route>
                </Route>

                {/* 404 Fallback */}
                <Route path="*" element={<NotFoundPage />} />
            </Routes>
        </Suspense>
    );
}
