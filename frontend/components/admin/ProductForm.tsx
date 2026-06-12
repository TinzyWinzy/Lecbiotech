'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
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

export default function ProductForm() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [file, setFile] = useState<File | null>(null);

    const { register, handleSubmit, formState: { errors } } = useForm<ProductFormValues>({
        resolver: zodResolver(productSchema),
    });

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const onSubmit = async (data: ProductFormValues) => {
        setLoading(true);

        try {
            // 1. Create Product
            const response = await productApi.createProduct(data);

            if (response && response.success) {
                const productId = response.data._id;

                // 2. Upload Image if exists
                if (file) {
                    const formData = new FormData();
                    formData.append('file', file);
                    await productApi.uploadPhoto(productId, formData);
                }

                alert('Product created successfully!');
                router.push('/admin/products');
            }
        } catch (err: any) {
            console.error(err);
            alert('Failed to create product. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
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

                <div>
                    <label className="block text-sm font-medium text-gray-700">Category</label>
                    <select
                        {...register('category')}
                        className="mt-1 block w-full rounded-md border-gray-300 py-2 shadow-sm focus:border-black focus:ring-black sm:text-sm border px-3"
                    >
                        <option value="">Select Category</option>
                        <option value="Moisturizers">Moisturizers</option>
                        <option value="Serums">Serums</option>
                        <option value="Cleansers">Cleansers</option>
                        <option value="Sun Protection">Sun Protection</option>
                        <option value="Body Care">Body Care</option>
                    </select>
                    {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category.message}</p>}
                </div>

                <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700">Product Image</label>
                    <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                        <div className="space-y-1 text-center">
                            <Upload className="mx-auto h-12 w-12 text-gray-400" />
                            <div className="flex text-sm text-gray-600">
                                <label className="relative cursor-pointer bg-white rounded-md font-medium text-black focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-black">
                                    <span>Upload a file</span>
                                    <input type="file" className="sr-only" onChange={handleFileChange} accept="image/*" />
                                </label>
                                <p className="pl-1">or drag and drop</p>
                            </div>
                            <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
                            {file && <p className="text-sm font-bold text-green-600 mt-2">{file.name}</p>}
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex justify-end pt-5">
                <button
                    type="button"
                    onClick={() => router.back()}
                    className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none mr-3"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex justify-center rounded-md border border-transparent bg-black px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 disabled:opacity-50"
                >
                    {loading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : null}
                    Create Product
                </button>
            </div>

        </form>
    );
}
