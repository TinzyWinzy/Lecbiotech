'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { productApi } from '@/lib/api';
import Navbar from '@/components/layout/Navbar';
import { useCart } from '@/components/providers/CartProvider';
import { ShoppingBag, ChevronLeft, Minus, Plus } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { getImageUrl } from '@/lib/utils';
import { Product } from '@/types';

export default function ProductPage() {
    const params = useParams();
    const id = params?.id as string;
    const { addToCart } = useCart();
    const [qty, setQty] = useState(1);

    const { data: productData, isLoading } = useQuery({
        queryKey: ['product', id],
        queryFn: () => productApi.getProduct(id),
        enabled: !!id,
    });

    const product = productData?.data as Product;

    const handleAddToCart = () => {
        if (product) {
            addToCart({
                product: product._id,
                name: product.name,
                price: product.price,
                qty: qty,
                image: product.photo,
                countInStock: product.stock,
            });
            alert('Added to cart!');
        }
    };

    if (isLoading) {
        return (
            <main className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-pulse flex flex-col items-center">
                    <div className="h-48 w-48 bg-gray-200 rounded-xl mb-4"></div>
                    <div className="h-4 w-32 bg-gray-200 rounded mb-2"></div>
                </div>
            </main>
        );
    }

    if (!product) {
        return (
            <main className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-900">Product not found</h1>
                    <Link href="/" className="text-blue-600 hover:underline mt-4 inline-block">
                        Back to Home
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-gray-50">
            <Navbar />

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <Link href="/" className="inline-flex items-center text-sm text-gray-500 hover:text-black mb-8">
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Back to Shop
                </Link>

                <div className="lg:grid lg:grid-cols-2 lg:gap-x-12 lg:items-start">
                    {/* Image Gallery Placeholder */}
                    <div className="aspect-square w-full overflow-hidden rounded-2xl bg-white shadow-sm flex items-center justify-center relative">
                        <div className="text-gray-400 relative w-full h-full">
                            {product.photo && product.photo !== 'no-photo.jpg' ? (
                                <Image
                                    src={getImageUrl(product.photo) || ''}
                                    alt={product.name}
                                    fill
                                    className="object-cover"
                                    priority
                                />
                            ) : (
                                <div className="flex items-center justify-center h-full">
                                    <span className="text-4xl text-gray-300">No Image</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Product Info */}
                    <div className="mt-10 px-4 sm:mt-16 sm:px-0 lg:mt-0">
                        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">{product.name}</h1>

                        <div className="mt-3">
                            <h2 className="sr-only">Product information</h2>
                            <p className="text-3xl text-gray-900">${product.price}</p>
                        </div>

                        <div className="mt-3">
                            <span className={`inline-flex items-center rounded-full px-3 py-0.5 text-sm font-medium ${product.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                            </span>
                        </div>

                        <div className="mt-6">
                            <h3 className="sr-only">Description</h3>
                            <div
                                className="space-y-6 text-base text-gray-700"
                                dangerouslySetInnerHTML={{ __html: product.description }}
                            />
                        </div>

                        <div className="mt-10 border-t border-gray-200 pt-10">
                            <div className="flex items-center justify-between mb-6">
                                <span className="text-sm font-medium text-gray-900">Quantity</span>
                                <div className="flex items-center border border-gray-300 rounded-full">
                                    <button
                                        onClick={() => setQty(Math.max(1, qty - 1))}
                                        className="p-2 hover:bg-gray-100 rounded-l-full"
                                        disabled={qty <= 1}
                                    >
                                        <Minus className="h-4 w-4 text-gray-500" />
                                    </button>
                                    <span className="px-4 font-semibold text-gray-900">{qty}</span>
                                    <button
                                        onClick={() => setQty(Math.min(product.stock, qty + 1))}
                                        className="p-2 hover:bg-gray-100 rounded-r-full"
                                        disabled={qty >= product.stock}
                                    >
                                        <Plus className="h-4 w-4 text-gray-500" />
                                    </button>
                                </div>
                            </div>

                            <button
                                onClick={handleAddToCart}
                                disabled={product.stock === 0}
                                className="flex w-full items-center justify-center rounded-full border border-transparent bg-black px-8 py-3 text-base font-medium text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all active:scale-95"
                            >
                                <ShoppingBag className="mr-2 h-5 w-5" />
                                Add to Cart
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
