'use client';

import { useQuery } from '@tanstack/react-query';
import { orderApi } from '@/lib/api';
import axios from 'axios';
import { Loader2, DollarSign, ShoppingBag, Package, TrendingUp } from 'lucide-react';
import Link from 'next/link';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

async function fetchOrderAnalytics() {
    const res = await axios.get(`${API_BASE}/analytics/orders`, {
        withCredentials: true,
    });
    return res.data.data;
}

async function fetchStockAnalytics() {
    const res = await axios.get(`${API_BASE}/analytics/stock`, {
        withCredentials: true,
    });
    return res.data.data;
}

export default function AdminDashboard() {
    const { data: orderStats, isLoading: orderLoading } = useQuery({
        queryKey: ['order-analytics'],
        queryFn: fetchOrderAnalytics,
    });

    const { data: stockData, isLoading: stockLoading } = useQuery({
        queryKey: ['stock-analytics'],
        queryFn: fetchStockAnalytics,
    });

    const lowStock = Array.isArray(stockData) ? stockData.filter((p: any) => p.stock < 10).length : 0;
    const totalProducts = Array.isArray(stockData) ? stockData.length : 0;

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-2xl font-bold tracking-tight">Dashboard Overview</h1>
                <p className="text-gray-500 text-sm">Welcome back. Here is what is happening today.</p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    label="Total Revenue"
                    value={orderStats ? `$${orderStats.overview.totalRevenue.toFixed(2)}` : '-'}
                    icon={DollarSign}
                    color="text-green-600"
                    loading={orderLoading}
                />
                <StatCard
                    label="Total Orders"
                    value={orderStats?.overview.totalOrders.toString() || '-'}
                    icon={ShoppingBag}
                    color="text-blue-600"
                    loading={orderLoading}
                />
                <StatCard
                    label="Total Products"
                    value={totalProducts.toString()}
                    icon={Package}
                    color="text-purple-600"
                    loading={stockLoading}
                />
                <StatCard
                    label="Low Stock Alerts"
                    value={lowStock.toString()}
                    icon={TrendingUp}
                    color={lowStock > 0 ? 'text-red-600' : 'text-gray-600'}
                    loading={stockLoading}
                />
            </div>

            <div className="mt-10 rounded-xl border bg-white p-6 shadow-sm">
                <h3 className="font-semibold mb-4">Quick Actions</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Link
                        href="/admin/products/new"
                        className="rounded-lg border p-4 hover:bg-gray-50 transition-colors"
                    >
                        <h4 className="font-medium text-gray-900">Add Product</h4>
                        <p className="text-sm text-gray-500 mt-1">Create a new catalog item</p>
                    </Link>
                    <Link
                        href="/admin/orders"
                        className="rounded-lg border p-4 hover:bg-gray-50 transition-colors"
                    >
                        <h4 className="font-medium text-gray-900">Manage Orders</h4>
                        <p className="text-sm text-gray-500 mt-1">Process and dispatch orders</p>
                    </Link>
                    <Link
                        href="/admin/analytics"
                        className="rounded-lg border p-4 hover:bg-gray-50 transition-colors"
                    >
                        <h4 className="font-medium text-gray-900">View Analytics</h4>
                        <p className="text-sm text-gray-500 mt-1">Track performance metrics</p>
                    </Link>
                </div>
            </div>
        </div>
    );
}

function StatCard({ label, value, icon: Icon, color, loading }: { label: string; value: string; icon: any; color: string; loading: boolean }) {
    return (
        <div className="rounded-xl border bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">{label}</p>
                <Icon className={`h-5 w-5 ${color}`} />
            </div>
            {loading ? (
                <Loader2 className="animate-spin h-6 w-6 mt-2" />
            ) : (
                <h3 className="mt-2 text-2xl font-bold">{value}</h3>
            )}
        </div>
    );
}
