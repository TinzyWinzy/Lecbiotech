'use client';

import Link from 'next/link';
import { LayoutDashboard, ShoppingCart, Package, Users, BarChart3, LogOut } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/components/providers/AuthProvider';

const sidebarItems = [
    { icon: LayoutDashboard, label: 'Overview', href: '/admin' },
    { icon: ShoppingCart, label: 'Orders', href: '/admin/orders' },
    { icon: Package, label: 'Products', href: '/admin/products' },
    { icon: Users, label: 'Customers', href: '/admin/customers' },
    { icon: BarChart3, label: 'Analytics', href: '/admin/analytics' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const { user, logout } = useAuth();

    return (
        <div className="flex min-h-screen bg-gray-100">
            <aside className="fixed left-0 top-0 h-full w-64 border-r bg-white">
                <div className="flex h-16 items-center px-6 border-b">
                    <span className="text-xl font-bold tracking-tighter">Admin Tower</span>
                </div>

                <nav className="mt-6 flex flex-col gap-1 px-4">
                    {sidebarItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${isActive ? 'bg-black text-white' : 'text-gray-600 hover:bg-gray-100'
                                    }`}
                            >
                                <Icon className="h-4 w-4" />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="absolute bottom-0 w-full border-t p-4 space-y-2">
                    {user && (
                        <div className="px-4 py-2 text-xs text-gray-500">
                            {user.name}
                            <div className="text-[10px] uppercase tracking-wider">{user.role}</div>
                        </div>
                    )}
                    <button
                        onClick={logout}
                        className="flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                    >
                        <LogOut className="h-4 w-4" />
                        Logout
                    </button>
                </div>
            </aside>

            <main className="ml-64 flex-1 p-8">
                {children}
            </main>
        </div>
    );
}
