'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productApi } from '@/lib/api';
import { Loader2, Upload } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const productSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    description: z.string().min(10, 'Description must be at least 10 characters'),
    price: z.preprocess((val) => Number(val), z.number().min(0.01, 'Price must be greater than 0')),
    stock: z.preprocess((val) => Number(val), z.number().int().min(0, 'Stock cannot be negative')),
    category: z.string().min(1, 'Please select a category'),
});

type ProductFormValues = z.infer<typeof productSchema>;

const CATEGORIES = [
    { value: 'Moisturizers', label: 'Moisturizers' },
    { value: 'Serums', label: 'Serums' },
    { value: 'Cleansers', label: 'Cleansers' },
    { value: 'Sun Protection', label: 'Sun Protection' },
    { value: 'Body Care', label: 'Body Care' },
];

export default function EditProductPage() {
    const router = useRouter();
    const params = useParams();
    const id = params?.id as string;
    const queryClient = useQueryClient();
    const [loading, setLoading] = useState(false);
    const [file, setFile] = useState<File | null>(null);

    const { data, isLoading } = useQuery({
        queryKey: ['product', id],
        queryFn: () => productApi.getProduct(id),
        enabled: !!id,
    });

    const { register, handleSubmit, reset, formState: { errors } } = useForm<ProductFormValues>({
        resolver: zodResolver(productSchema),
    });

    useEffect(() => {
        if (data?.data) {
            const p = data.data;
            reset({
                name: p.name,
                description: p.description,
                price: p.price,
                stock: p.stock,
                category: p.category,
            });
        }
    }, [data, reset]);

    const updateMutation = useMutation({
        mutationFn: (values: ProductFormValues) => productApi.updateProduct(id, values),
        onSuccess: async () => {
            if (file) {
                const formData = new FormData();
                formData.append('file', file);
                try {
                    await productApi.uploadPhoto(id, formData);
                } catch (err) {
                    console.error('Photo upload failed', err);
                }
            }
            queryClient.invalidateQueries({ queryKey: ['admin-products'] });
            queryClient.invalidateQueries({ queryKey: ['product', id] });
            alert('Product updated!');
            router.push('/admin/products');
        },
        onError: (err: any) => {
            alert(err?.response?.data?.error || 'Failed to update product');
        },
    });

    const onSubmit = (data: ProductFormValues) => {
        setLoading(true);
        updateMutation.mutate(data, {
            onSettled: () => setLoading(false),
        });
    };

    if (isLoading) {
        return <div className="flex justify-center py-20"><Loader2 className="animate-spin h-8 w-8" /></div>;
    }

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-2xl font-bold tracking-tight">Edit Product</h1>
                <p className="text-gray-500 text-sm">Update product details and inventory.</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl bg-white p-8 rounded-xl border shadow-sm">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Product Name</label>
                        <input
                            type="text"
                            {...register('name')}
                            className="mt-1 block w-full rounded-md border-gray-300 py-2 shadow-sm focus:border-black focus:ring-black sm:text-sm border px-3"
                        />
                        {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
                    </div>

                    <div className="sm:col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Description</label>
                        <textarea
                            rows={4}
                            {...register('description')}
                            className="mt-1 block w-full rounded-md border-gray-300 py-2 shadow-sm focus:border-black focus:ring-black sm:text-sm border px-3"
                        />
                        {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Price ($)</label>
                        <input
                            type="number"
                            step="0.01"
                            {...register('price')}
                            className="mt-1 block w-full rounded-md border-gray-300 py-2 shadow-sm focus:border-black focus:ring-black sm:text-sm border px-3"
                        />
                        {errors.price && <p className="text-red-500 text-xs mt-1">{errors.price.message}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Stock Quantity</label>
                        <input
                            type="number"
                            {...register('stock')}
                            className="mt-1 block w-full rounded-md border-gray-300 py-2 shadow-sm focus:border-black focus:ring-black sm:text-sm border px-3"
                        />
                        {errors.stock && <p className="text-red-500 text-xs mt-1">{errors.stock.message}</p>}
                    </div>

                    <div className="sm:col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Category</label>
                        <select
                            {...register('category')}
                            className="mt-1 block w-full rounded-md border-gray-300 py-2 shadow-sm focus:border-black focus:ring-black sm:text-sm border px-3"
                        >
                            <option value="">Select Category</option>
                            {CATEGORIES.map((c) => (
                                <option key={c.value} value={c.value}>{c.label}</option>
                            ))}
                        </select>
                        {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category.message}</p>}
                    </div>

                    <div className="sm:col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Replace Product Image (optional)</label>
                        <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                            <div className="space-y-1 text-center">
                                <Upload className="mx-auto h-12 w-12 text-gray-400" />
                                <div className="flex text-sm text-gray-600">
                                    <label className="relative cursor-pointer bg-white rounded-md font-medium text-black">
                                        <span>Upload a file</span>
                                        <input type="file" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] || null)} accept="image/*" />
                                    </label>
                                </div>
                                {file && <p className="text-sm font-bold text-green-600 mt-2">{file.name}</p>}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end pt-5">
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 mr-3"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="inline-flex justify-center rounded-md border border-transparent bg-black px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-gray-800 disabled:opacity-50"
                    >
                        {loading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : null}
                        Save Changes
                    </button>
                </div>
            </form>
        </div>
    );
}
