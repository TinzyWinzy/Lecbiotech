'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { orderApi } from '@/lib/api';
import { Loader2 } from 'lucide-react';
import { Order } from '@/types';

const statusOptions = ['Processing', 'Shipped', 'Delivered', 'Cancelled'] as const;

const statusStyles: Record<string, string> = {
    Processing: 'bg-yellow-100 text-yellow-800',
    Shipped: 'bg-blue-100 text-blue-800',
    Delivered: 'bg-green-100 text-green-800',
    Cancelled: 'bg-red-100 text-red-800',
};

export default function AdminOrdersPage() {
    const queryClient = useQueryClient();

    const { data, isLoading } = useQuery({
        queryKey: ['admin-orders'],
        queryFn: () => orderApi.getOrders(),
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, status }: { id: string; status: string }) =>
            orderApi.updateOrderStatus(id, status),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
        },
        onError: (err: any) => {
            const message = err?.response?.data?.error || 'Failed to update order status';
            alert(message);
        },
    });

    const handleStatusChange = (id: string, newStatus: string) => {
        if (confirm(`Change order status to ${newStatus}?`)) {
            updateMutation.mutate({ id, status: newStatus });
        }
    };

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-2xl font-bold tracking-tight">Orders Management</h1>
                <p className="text-gray-500 text-sm">View and manage all customer orders.</p>
            </div>

            <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
                <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b">
                        <tr>
                            <th className="px-6 py-3 text-left font-medium text-gray-500">Order ID</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500">Customer</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500">Total</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500">Paid</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500">Status</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {isLoading ? (
                            <tr>
                                <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                                    <Loader2 className="animate-spin h-6 w-6 mx-auto mb-2" />
                                    Loading orders...
                                </td>
                            </tr>
                        ) : data?.data?.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                                    No orders found.
                                </td>
                            </tr>
                        ) : (
                            data?.data?.map((order: Order) => {
                                const customerName = typeof order.user === 'object' && order.user !== null
                                    ? (order.user as any).name
                                    : 'Customer';
                                return (
                                    <tr key={order._id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 font-mono text-xs">#{order._id.substring(0, 8)}</td>
                                        <td className="px-6 py-4 text-gray-900">{customerName}</td>
                                        <td className="px-6 py-4 font-medium">${order.totalPrice?.toFixed(2)}</td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${order.isPaid ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                {order.isPaid ? 'Paid' : 'Unpaid'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyles[order.status || 'Processing']}`}>
                                                {order.status || 'Processing'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <select
                                                className="text-xs border-gray-300 rounded-md shadow-sm focus:border-black focus:ring-black"
                                                value={order.status || 'Processing'}
                                                onChange={(e) => handleStatusChange(order._id, e.target.value)}
                                            >
                                                {statusOptions.map((s) => (
                                                    <option key={s} value={s}>{s}</option>
                                                ))}
                                            </select>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
