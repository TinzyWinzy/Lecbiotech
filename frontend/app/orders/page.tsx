'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import Link from 'next/link';
import { Order } from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

export default function MyOrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetch = async () => {
            try {
                const res = await fetch(`${API_BASE}/orders/myorders`, {
                    credentials: 'include',
                });
                if (!res.ok) throw new Error('Failed to load orders');
                const data = await res.json();
                setOrders(data.data || []);
            } catch (err: any) {
                setError(err.message || 'Failed to load orders');
            } finally {
                setLoading(false);
            }
        };
        fetch();
    }, []);

    return (
        <main className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">My Orders</h1>

                {loading ? (
                    <div className="text-center text-gray-500 py-10">Loading orders...</div>
                ) : error ? (
                    <div className="text-center text-red-500 py-10">{error}</div>
                ) : orders.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-2xl border shadow-sm">
                        <h2 className="text-xl font-semibold text-gray-700">No orders yet</h2>
                        <p className="mt-2 text-gray-500">Start shopping to see your orders here.</p>
                        <Link href="/" className="mt-6 inline-block rounded-full bg-black px-6 py-3 text-sm font-semibold text-white hover:bg-gray-800">
                            Browse Products
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {orders.map((order) => (
                            <Link
                                key={order._id}
                                href={`/orders/${order._id}`}
                                className="block bg-white rounded-xl border shadow-sm p-6 hover:shadow-md transition-shadow"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-xs font-mono text-gray-500">#{order._id.substring(0, 8)}</span>
                                    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                                        order.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                                        order.status === 'Cancelled' ? 'bg-red-100 text-red-800' :
                                        order.status === 'Shipped' ? 'bg-blue-100 text-blue-800' :
                                        'bg-yellow-100 text-yellow-800'
                                    }`}>
                                        {order.status}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            {new Date(order.createdAt).toLocaleDateString()}
                                        </p>
                                        <p className="text-sm text-gray-700">
                                            {order.orderItems.length} item{order.orderItems.length !== 1 ? 's' : ''}
                                        </p>
                                    </div>
                                    <p className="text-lg font-bold text-gray-900">${order.totalPrice.toFixed(2)}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}
