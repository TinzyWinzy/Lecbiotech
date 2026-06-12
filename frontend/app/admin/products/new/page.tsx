'use client';

import ProductForm from '@/components/admin/ProductForm';

export default function NewProductPage() {
    return (
        <div>
            <div className="mb-8">
                <h1 className="text-2xl font-bold tracking-tight">Add New Product</h1>
                <p className="text-gray-500 text-sm">Create a new item in your inventory.</p>
            </div>
            <ProductForm />
        </div>
    );
}
