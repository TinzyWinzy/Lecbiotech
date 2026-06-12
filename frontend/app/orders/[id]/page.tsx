'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Link from 'next/link';
import { CheckCircle, Clock, Truck, XCircle } from 'lucide-react';
import { Order } from '@/types';
import { getImageUrl } from '@/lib/utils';

const statusMap = {
    Processing: { icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-100' },
    Shipped: { icon: Truck, color: 'text-blue-600', bg: 'bg-blue-100' },
    Delivered: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-100' },
    Cancelled: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-100' },
} as const;

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

export default function OrderDetailPage() {
    const params = useParams();
    const id = params?.id as string;
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!id) return;
        const fetch = async () => {
            try {
                const res = await fetch(`${API_BASE}/orders/${id}`, {
                    credentials: 'include',
                });
                if (!res.ok) throw new Error('Order not found');
                const data = await res.json();
                setOrder(data.data);
            } catch (err: any) {
                setError(err.message || 'Failed to load order');
            } finally {
                setLoading(false);
            }
        };
        fetch();
    }, [id]);

    if (loading) {
        return (
            <main className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="max-w-3xl mx-auto p-8 text-center text-gray-500">Loading order...</div>
            </main>
        );
    }

    if (error || !order) {
        return (
            <main className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="max-w-3xl mx-auto p-8 text-center">
                    <h1 className="text-2xl font-bold text-gray-900">Order not found</h1>
                    <Link href="/" className="text-blue-600 hover:underline mt-4 inline-block">Back to Home</Link>
                </div>
            </main>
        );
    }

    const status = statusMap[order.status as keyof typeof statusMap] || statusMap.Processing;
    const StatusIcon = status.icon;

    return (
        <main className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-3xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
                <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
                    <div className="p-6 border-b">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">Order Confirmation</h1>
                                <p className="text-sm text-gray-500">Order #{order._id.substring(0, 8)}</p>
                            </div>
                            <div className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${status.bg} ${status.color}`}>
                                <StatusIcon className="h-4 w-4" />
                                {order.status}
                            </div>
                        </div>
                    </div>

                    <ul className="divide-y divide-gray-200">
                        {order.orderItems.map((item, idx) => (
                            <li key={idx} className="flex p-6">
                                <div className="h-20 w-20 rounded-md bg-gray-100 overflow-hidden flex-shrink-0">
                                    {item.image ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img src={getImageUrl(item.image) || ''} alt={item.name || ''} className="h-full w-full object-cover" />
                                    ) : null}
                                </div>
                                <div className="ml-6 flex-1">
                                    <h3 className="text-base font-medium text-gray-900">{item.name}</h3>
                                    <p className="text-sm text-gray-500">Qty: {item.qty}</p>
                                </div>
                                <div className="text-base font-medium text-gray-900">
                                    ${(item.price || 0).toFixed(2)}
                                </div>
                            </li>
                        ))}
                    </ul>

                    <div className="p-6 border-t bg-gray-50 space-y-2">
                        <div className="flex justify-between text-sm">
                            <span>Subtotal</span>
                            <span>${order.itemsPrice?.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span>Shipping</span>
                            <span>${order.shippingPrice?.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-base font-bold border-t pt-2">
                            <span>Total</span>
                            <span>${order.totalPrice?.toFixed(2)}</span>
                        </div>
                    </div>

                    <div className="p-6 border-t space-y-2 text-sm text-gray-600">
                        <p><span className="font-medium">Shipping to:</span> {order.shippingAddress.address}, {order.shippingAddress.city}, {order.shippingAddress.country}</p>
                        <p><span className="font-medium">Payment:</span> {order.paymentMethod}</p>
                        <p><span className="font-medium">Status:</span> {order.isPaid ? 'Paid' : 'Pending payment'}</p>
                    </div>
                </div>

                <div className="mt-6 text-center">
                    <Link href="/orders" className="text-sm font-medium text-black hover:underline">
                        View all orders →
                    </Link>
                </div>
            </div>
        </main>
    );
}
