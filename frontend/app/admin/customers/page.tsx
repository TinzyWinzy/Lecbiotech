'use client';

import { useQuery } from '@tanstack/react-query';
import { userApi } from '@/lib/api';
import { Loader2 } from 'lucide-react';
import { User } from '@/types';

export default function AdminCustomersPage() {
    const { data, isLoading } = useQuery({
        queryKey: ['admin-customers'],
        queryFn: () => userApi.getUsers(),
    });

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-2xl font-bold tracking-tight">Customer Management</h1>
                <p className="text-gray-500 text-sm">View and manage your customer base.</p>
            </div>

            <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
                <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b">
                        <tr>
                            <th className="px-6 py-3 text-left font-medium text-gray-500">Name</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500">Email</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500">Role</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500">Joined</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {isLoading ? (
                            <tr>
                                <td colSpan={4} className="px-6 py-12 text-center text-gray-400">
                                    <Loader2 className="animate-spin h-6 w-6 mx-auto mb-2" />
                                    Loading customers...
                                </td>
                            </tr>
                        ) : data?.data?.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="px-6 py-12 text-center text-gray-400">
                                    No customers registered yet.
                                </td>
                            </tr>
                        ) : (
                            data?.data?.map((user: User) => (
                                <tr key={user._id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900">{user.name}</td>
                                    <td className="px-6 py-4 text-gray-500">{user.email}</td>
                                    <td className="px-6 py-4">
                                        <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800">
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-gray-500">
                                        {user._id ? new Date(parseInt(user._id.substring(0, 8), 16) * 1000).toLocaleDateString() : '-'}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
