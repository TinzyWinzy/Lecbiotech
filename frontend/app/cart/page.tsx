'use client';

import Navbar from '@/components/layout/Navbar';
import { useCart } from '@/components/providers/CartProvider';
import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { getImageUrl } from '@/lib/utils';

export default function CartPage() {
    const { cartItems, removeFromCart, updateQty, subtotal } = useCart();

    return (
        <main className="min-h-screen bg-gray-50">
            <Navbar />

            <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
                <h1 className="text-3xl font-bold tracking-tight text-gray-900 mb-8">Your Cart</h1>

                {cartItems.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-2xl border shadow-sm">
                        <ShoppingBag className="mx-auto h-16 w-16 text-gray-300" />
                        <h2 className="mt-4 text-xl font-semibold text-gray-700">Your cart is empty</h2>
                        <p className="mt-2 text-gray-500">Add some products to get started.</p>
                        <Link
                            href="/"
                            className="mt-6 inline-block rounded-full bg-black px-6 py-3 text-sm font-semibold text-white hover:bg-gray-800 transition-all"
                        >
                            Continue Shopping
                        </Link>
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
                        <ul role="list" className="divide-y divide-gray-200">
                            {cartItems.map((item) => (
                                <li key={item.product} className="flex p-4 sm:p-6">
                                    <div className="flex-shrink-0">
                                        <div className="h-24 w-24 rounded-md bg-gray-100 overflow-hidden">
                                            {item.image ? (
                                                // eslint-disable-next-line @next/next/no-img-element
                                                <img
                                                    src={getImageUrl(item.image) || ''}
                                                    alt={item.name}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-full items-center justify-center text-xs text-gray-400">
                                                    No Img
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="ml-6 flex flex-1 flex-col">
                                        <div className="flex justify-between text-base font-medium text-gray-900">
                                            <h3>{item.name}</h3>
                                            <p className="ml-4">${(item.price * item.qty).toFixed(2)}</p>
                                        </div>
                                        <p className="mt-1 text-sm text-gray-500">${item.price} each</p>
                                        <div className="mt-4 flex flex-1 items-end justify-between">
                                            <div className="flex items-center border border-gray-300 rounded-full">
                                                <button
                                                    onClick={() => updateQty(item.product, Math.max(1, item.qty - 1))}
                                                    className="px-3 py-1 hover:bg-gray-100 rounded-l-full"
                                                    disabled={item.qty <= 1}
                                                >
                                                    -
                                                </button>
                                                <span className="px-4 text-sm font-semibold">{item.qty}</span>
                                                <button
                                                    onClick={() => updateQty(item.product, Math.min(item.countInStock, item.qty + 1))}
                                                    className="px-3 py-1 hover:bg-gray-100 rounded-r-full"
                                                    disabled={item.qty >= item.countInStock}
                                                >
                                                    +
                                                </button>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => removeFromCart(item.product)}
                                                className="text-sm font-medium text-red-600 hover:text-red-500 flex items-center gap-1"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                        <div className="border-t border-gray-200 p-6 space-y-4">
                            <div className="flex items-center justify-between text-base">
                                <span className="text-gray-600">Subtotal</span>
                                <span className="font-bold text-gray-900">${subtotal.toFixed(2)}</span>
                            </div>
                            <Link
                                href="/checkout"
                                className="w-full flex items-center justify-center gap-2 rounded-full bg-black px-6 py-3 text-base font-bold text-white hover:bg-gray-800 transition-all"
                            >
                                Checkout
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}
