'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCart } from '@/components/providers/CartProvider';
import { useAuth } from '@/components/providers/AuthProvider';
import { ShoppingBag, User, Search, Menu, LogOut } from 'lucide-react';

export default function Navbar() {
    const { cartItems } = useCart();
    const { user, logout } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const [query, setQuery] = useState(searchParams?.get('q') || '');

    const cartCount = cartItems.reduce((acc, item) => acc + item.qty, 0);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        const params = new URLSearchParams();
        if (query) params.set('q', query);
        router.push(`/?${params.toString()}`);
    };

    return (
        <nav className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                <div className="flex items-center gap-4">
                    <Menu className="h-6 w-6 lg:hidden" />
                    <Link href="/" className="text-2xl font-bold tracking-tighter text-black">
                        LECBiotec
                    </Link>
                </div>

                <form onSubmit={handleSearch} className="hidden flex-1 justify-center px-8 lg:flex">
                    <div className="relative w-full max-w-md">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search products..."
                            className="w-full rounded-full border border-gray-200 bg-gray-50 py-2 pl-10 pr-4 text-sm outline-none transition-all focus:border-black focus:bg-white"
                        />
                    </div>
                </form>

                <div className="flex items-center gap-6">
                    {user ? (
                        <div className="flex items-center gap-4">
                            <span className="hidden sm:inline text-sm text-gray-700">
                                Hi, {user.name.split(' ')[0]}
                            </span>
                            <button
                                onClick={logout}
                                className="text-gray-700 hover:text-black"
                                title="Logout"
                            >
                                <LogOut className="h-5 w-5" />
                            </button>
                        </div>
                    ) : (
                        <Link href="/auth/login" className="text-gray-700 hover:text-black">
                            <User className="h-6 w-6" />
                        </Link>
                    )}
                    <Link href="/cart" className="relative text-gray-700 hover:text-black">
                        <ShoppingBag className="h-6 w-6" />
                        {cartCount > 0 && (
                            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-black text-[10px] text-white">
                                {cartCount}
                            </span>
                        )}
                    </Link>
                </div>
            </div>
        </nav>
    );
}
