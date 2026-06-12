'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productApi } from '@/lib/api';
import Link from 'next/link';
import { Product } from '@/types';

export default function AdminProductsPage() {

    const queryClient = useQueryClient();
    const { data, isLoading } = useQuery({
        queryKey: ['admin-products'],
        queryFn: () => productApi.getProducts(),
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => productApi.deleteProduct(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-products'] }),
        onError: (err: any) => alert(err?.response?.data?.error || 'Failed to delete product'),
    });

    const handleDelete = (id: string, name: string) => {
        if (confirm(`Are you sure you want to delete "${name}"?`)) {
            deleteMutation.mutate(id);
        }
    };

    return (
        <div>
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Products Management</h1>
                    <p className="text-gray-500 text-sm">Add, edit, or remove products from your catalog.</p>
                </div>
                <Link href="/admin/products/new" className="rounded-lg bg-black px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800 transition-all">
                    + Add Product
                </Link>
            </div>

            <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
                <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b">
                        <tr>
                            <th className="px-6 py-3 text-left font-medium text-gray-500">Name</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500">Category</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500">Price</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500">Stock</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {isLoading ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                                    Loading products...
                                </td>
                            </tr>
                        ) : data?.data?.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                                    No products yet. Click "Add Product" to create one.
                                </td>
                            </tr>
                        ) : (
                            data?.data?.map((product: Product) => (
                                <tr key={product._id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium">{product.name}</td>
                                    <td className="px-6 py-4 text-gray-500">{product.category}</td>
                                    <td className="px-6 py-4">${product.price}</td>
                                    <td className="px-6 py-4">
                                        <span className={product.stock < 10 ? 'text-red-600 font-semibold' : ''}>
                                            {product.stock}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <Link
                                            href={`/admin/products/${product._id}`}
                                            className="text-blue-600 hover:underline mr-3"
                                        >
                                            Edit
                                        </Link>
                                        <button
                                            onClick={() => handleDelete(product._id, product.name)}
                                            disabled={deleteMutation.isPending}
                                            className="text-red-600 hover:underline disabled:opacity-50"
                                        >
                                            Delete
                                        </button>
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
