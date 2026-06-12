'use client';

import Navbar from '@/components/layout/Navbar';
import CheckoutForm from '@/components/checkout/CheckoutForm';
import { useCart } from '@/components/providers/CartProvider';
import { getImageUrl } from '@/lib/utils';

export default function CheckoutPage() {
    const { cartItems, subtotal } = useCart();

    if (cartItems.length === 0) {
        return (
            <main className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 text-center">
                    <h1 className="text-3xl font-extrabold text-gray-900">Your cart is empty</h1>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-gray-50">
            <Navbar />

            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <div className="lg:grid lg:grid-cols-2 lg:gap-x-12 xl:gap-x-16">
                    <div className="mt-10 lg:mt-0">
                        <h2 className="text-lg font-medium text-gray-900">Order Summary</h2>
                        <div className="mt-4 rounded-xl border bg-white shadow-sm overflow-hidden">
                            <ul role="list" className="divide-y divide-gray-200">
                                {cartItems.map((item) => (
                                    <li key={item.product} className="flex px-4 py-6 sm:px-6">
                                        <div className="flex-shrink-0">
                                            <div className="h-20 w-20 rounded-md bg-gray-100 overflow-hidden">
                                                {item.image ? (
                                                    // eslint-disable-next-line @next/next/no-img-element
                                                    <img src={getImageUrl(item.image) || ''} alt={item.name} className="h-full w-full object-cover" />
                                                ) : null}
                                            </div>
                                        </div>
                                        <div className="ml-6 flex flex-1 flex-col">
                                            <div className="flex justify-between text-base font-medium text-gray-900">
                                                <h3>{item.name}</h3>
                                                <p className="ml-4">${(item.price * item.qty).toFixed(2)}</p>
                                            </div>
                                            <p className="mt-1 text-sm text-gray-500">Qty {item.qty}</p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                            <div className="border-t border-gray-200 px-4 py-6 sm:px-6 space-y-4">
                                <div className="flex items-center justify-between">
                                    <dt className="text-sm text-gray-600">Subtotal</dt>
                                    <dd className="text-sm font-medium text-gray-900">${subtotal.toFixed(2)}</dd>
                                </div>
                                <div className="flex items-center justify-between">
                                    <dt className="text-sm text-gray-600">Shipping (Flat Rate)</dt>
                                    <dd className="text-sm font-medium text-gray-900">$10.00</dd>
                                </div>
                                <div className="flex items-center justify-between border-t border-gray-200 pt-4">
                                    <dt className="text-base font-bold text-gray-900">Total</dt>
                                    <dd className="text-base font-bold text-gray-900">${(subtotal + 10).toFixed(2)}</dd>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-10 lg:mt-0 order-first lg:order-last">
                        <h2 className="text-lg font-medium text-gray-900 mb-4">Payment Details</h2>
                        <div className="bg-white p-6 rounded-xl border shadow-sm">
                            <CheckoutForm />
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
