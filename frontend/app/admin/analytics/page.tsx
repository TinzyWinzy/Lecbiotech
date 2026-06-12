'use client';

import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { Loader2, TrendingUp, Package, DollarSign, Truck } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

interface OrderStats {
    overview: {
        totalOrders: number;
        avgTotalPrice: number;
        totalRevenue: number;
    };
    delivery: {
        avgDeliveryTime: number;
    };
}

async function fetchOrderAnalytics(): Promise<OrderStats> {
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

export default function AdminAnalyticsPage() {
    const { data: orderStats, isLoading: orderLoading } = useQuery({
        queryKey: ['order-analytics'],
        queryFn: fetchOrderAnalytics,
    });

    const { data: stockData, isLoading: stockLoading } = useQuery({
        queryKey: ['stock-analytics'],
        queryFn: fetchStockAnalytics,
    });

    const lowStockCount = Array.isArray(stockData) ? stockData.filter((p: any) => p.stock < 10).length : 0;

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-2xl font-bold tracking-tight">Analytics Dashboard</h1>
                <p className="text-gray-500 text-sm">Track revenue, orders, and business performance.</p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    label="Total Revenue"
                    value={orderStats ? `$${orderStats.overview.totalRevenue.toFixed(2)}` : '-'}
                    icon={DollarSign}
                    color="text-green-600"
                />
                <StatCard
                    label="Total Orders"
                    value={orderStats?.overview.totalOrders.toString() || '-'}
                    icon={TrendingUp}
                    color="text-blue-600"
                />
                <StatCard
                    label="Avg Delivery (hrs)"
                    value={orderStats?.delivery.avgDeliveryTime ? orderStats.delivery.avgDeliveryTime.toFixed(1) : '-'}
                    icon={Truck}
                    color="text-purple-600"
                />
                <StatCard
                    label="Low Stock Alerts"
                    value={lowStockCount.toString()}
                    icon={Package}
                    color={lowStockCount > 0 ? 'text-red-600' : 'text-gray-600'}
                />
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-xl border bg-white p-6 shadow-sm">
                    <h3 className="font-semibold mb-4">Stock Levels</h3>
                    {stockLoading ? (
                        <div className="h-64 flex items-center justify-center">
                            <Loader2 className="animate-spin h-6 w-6" />
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {Array.isArray(stockData) && stockData.slice(0, 8).map((product: any) => (
                                <div key={product._id} className="flex items-center justify-between text-sm">
                                    <span className="text-gray-700">{product.name}</span>
                                    <span className={`font-medium ${product.stock < 10 ? 'text-red-600' : 'text-gray-900'}`}>
                                        {product.stock} units
                                    </span>
                                </div>
                            ))}
                            {Array.isArray(stockData) && stockData.length === 0 && (
                                <p className="text-gray-400 text-center py-8">No products in inventory.</p>
                            )}
                        </div>
                    )}
                </div>

                <div className="rounded-xl border bg-white p-6 shadow-sm">
                    <h3 className="font-semibold mb-4">Order Performance</h3>
                    {orderLoading ? (
                        <div className="h-64 flex items-center justify-center">
                            <Loader2 className="animate-spin h-6 w-6" />
                        </div>
                    ) : orderStats ? (
                        <div className="space-y-4">
                            <div className="flex justify-between border-b pb-2">
                                <span className="text-sm text-gray-600">Average Order Value</span>
                                <span className="font-semibold">${orderStats.overview.avgTotalPrice.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between border-b pb-2">
                                <span className="text-sm text-gray-600">Total Revenue</span>
                                <span className="font-semibold">${orderStats.overview.totalRevenue.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between border-b pb-2">
                                <span className="text-sm text-gray-600">Avg Delivery Time</span>
                                <span className="font-semibold">{orderStats.delivery.avgDeliveryTime.toFixed(1)} hrs</span>
                            </div>
                        </div>
                    ) : (
                        <p className="text-gray-400 text-center py-8">No data available.</p>
                    )}
                </div>
            </div>
        </div>
    );
}

function StatCard({ label, value, icon: Icon, color }: { label: string; value: string; icon: any; color: string }) {
    return (
        <div className="rounded-xl border bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">{label}</p>
                <Icon className={`h-5 w-5 ${color}`} />
            </div>
            <h3 className="mt-2 text-2xl font-bold">{value}</h3>
        </div>
    );
}
