import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom';
import { lazy, Suspense } from 'react';

import { ProtectedRoute } from '../components/ProtectedRoute';
import { RoleGuard } from '../components/RoleGuard'; 
import { MainLayout } from '../components/layout/MainLayout';
import { AuthProvider } from '../context/AuthContext'; 
import { Loader2 } from 'lucide-react';

const Login = lazy(() => import('../pages/Login'));
const ForgotPassword = lazy(() => import('../pages/ForgotPassword')); 
const ResetPassword = lazy(() => import('../pages/ResetPassword')); 
const Dashboard = lazy(() => import('../pages/Dashboard'));
const Users = lazy(() => import('../pages/Users')); 
const Categories = lazy(() => import('../pages/Categories'));
const Products = lazy(() => import('../pages/Products'));
const InventoryHistory = lazy(() => import('../pages/InventoryHistory'));
const ServiceCategoriesPage = lazy(() => import('../pages/ServiceCategoriesPage'));

const SalonServicesPage = lazy(() => import('../pages/SalonServicesPage'));
const ServiceExecutionPage = lazy(() => import('../pages/ServiceExecutionPage'));
const ServiceExecutionsHistoryPage = lazy(() => import('../pages/ServiceExecutionsHistoryPage'));
const ChangePasswordPage = lazy(() => import('../pages/ChangePasswordPage'));

// eslint-disable-next-line react-refresh/only-export-components
const PageLoader = () => (
    <div className="h-full w-full flex flex-col items-center justify-center p-20">
        <Loader2 className="animate-spin text-[#c9707e] h-10 w-10 mb-2" />
        <p className="text-gray-400 font-bold text-xs uppercase tracking-widest">Cargando módulo...</p>
    </div>
);

export const router = createBrowserRouter([
    {
        path: '/',
        element: (
            <AuthProvider>
                <Outlet />
            </AuthProvider>
        ),
        children: [
            { path: 'login', element: <Suspense fallback={<PageLoader />}><Login /></Suspense> },
            { path: 'forgot-password', element: <Suspense fallback={<PageLoader />}><ForgotPassword /></Suspense> },
            { path: 'reset-password', element: <Suspense fallback={<PageLoader />}><ResetPassword /></Suspense> },
            
            {
                element: <ProtectedRoute />, 
                children: [
                    {
                        element: <MainLayout />, 
                        children: [
                            {
                                element: <Suspense fallback={<PageLoader />}><Outlet /></Suspense>,
                                children: [
                                    { path: 'dashboard', element: <Dashboard /> },
                                    { 
                                        path: 'categories', 
                                        element: (
                                            <RoleGuard allowedRoles={['SUPERADMIN', 'ADMIN']}>
                                                <Categories />
                                            </RoleGuard>
                                        ) 
                                    },
                                    { 
                                        path: 'products', 
                                        element: (
                                            <RoleGuard allowedRoles={['SUPERADMIN', 'ADMIN']}>
                                                <Products />
                                            </RoleGuard>
                                        ) 
                                    },
                                    
                                    { path: 'inventory/history', element: <RoleGuard allowedRoles={['SUPERADMIN', 'ADMIN']}><InventoryHistory /></RoleGuard> },
                                    
                                    { path: 'services/catalog', element: <RoleGuard allowedRoles={['SUPERADMIN', 'ADMIN']}><SalonServicesPage /></RoleGuard> },
                                    { path: 'services/executions/new', element: <RoleGuard allowedRoles={['SUPERADMIN', 'ADMIN']}><ServiceExecutionPage /></RoleGuard> },
                                    { path: 'services/categories', element: <RoleGuard allowedRoles={['SUPERADMIN', 'ADMIN']}><ServiceCategoriesPage /></RoleGuard> },
                                    { path: 'services/executions/history', element: <RoleGuard allowedRoles={['SUPERADMIN', 'ADMIN']}><ServiceExecutionsHistoryPage /></RoleGuard> },
                                    { path: 'change-password', element: <RoleGuard allowedRoles={['SUPERADMIN', 'ADMIN']}><ChangePasswordPage /></RoleGuard> },
                                    
                                    { 
                                        path: 'users', 
                                        element: (
                                            <RoleGuard allowedRoles={['SUPERADMIN']}>
                                                <Users />
                                            </RoleGuard>
                                        ) 
                                    },
                                ]
                            }
                        ]
                    }
                ]
            },
            { index: true, element: <Navigate to="/dashboard" replace /> },
            { path: '*', element: <Navigate to="/dashboard" replace /> }
        ]
    }
]);