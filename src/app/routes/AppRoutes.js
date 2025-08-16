import { Suspense, lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import RequireAuth from "../shared/components/RequireAuth";
import MainLayout from "app/shared/layouts/MainLayout";
import IssueReturnPage from "app/features/issue-return/pages/IssueReturnPage";

const DashboardPage = lazy(() => import("../dashboard/pages/DashboardPage"));
const LoginPage = lazy(() => import("../auth/pages/LoginPage"));
const NotFoundPage = lazy(() => import("../shared/pages/NotFoundPage"));
const BooksListPage = lazy(() => import("../features/books/pages/BooksListPage"));
const BookCreatePage = lazy(() => import("../features/books/pages/CreateBookPage"));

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
                        <Route path="/books">
                            <Route index element={<BooksListPage />} /> {/* /books */}
                            <Route path="create" element={<BookCreatePage />} /> {/* /books/create */}
                            {/* <Route path="edit/:id" element={<BookEditPage />} /> /books/edit/123 */}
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
