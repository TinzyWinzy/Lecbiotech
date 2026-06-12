'use client';

import { useState } from 'react';
import { useCart } from '@/components/providers/CartProvider';
import { orderApi } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function CheckoutForm() {
    const { cartItems, subtotal, clearCart } = useCart();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        email: '',
        phone: '',
        address: '',
        city: '',
        postalCode: '',
        country: 'Zimbabwe',
        method: 'ecocash',
        branch: 'Harare',
    });

    const handleCreateOrder = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const orderData = {
                orderItems: cartItems.map(item => ({
                    product: item.product,
                    name: item.name,
                    qty: item.qty,
                    image: item.image,
                    price: item.price
                })),
                shippingAddress: {
                    address: formData.address,
                    city: formData.city,
                    postalCode: formData.postalCode || '0000',
                    country: formData.country
                },
                paymentMethod: 'Paynow',
                itemsPrice: subtotal,
                taxPrice: 0,
                shippingPrice: 10,
                totalPrice: subtotal + 10,
                branch: formData.branch,
                orderType: 'standard'
            };

            const createdOrder = await orderApi.createOrder(orderData);

            if (createdOrder && createdOrder.success) {
                const orderId = createdOrder.data._id;

                const paynowRes = await orderApi.initiatePaynow(orderId, {
                    email: formData.email,
                    method: formData.method,
                    phone: formData.phone
                });

                if (paynowRes.success) {
                    clearCart();
                    if (paynowRes.redirectUrl) {
                        window.location.href = paynowRes.redirectUrl;
                    } else if (paynowRes.instructions) {
                        alert(paynowRes.instructions);
                        router.push(`/orders/${orderId}`);
                    } else {
                        router.push(`/orders/${orderId}`);
                    }
                } else {
                    setError('Payment could not be initiated. Please try again or upload POP.');
                }
            }

        } catch (err: any) {
            const data = err?.response?.data;
            const message = Array.isArray(data?.error)
                ? data.error.join(', ')
                : data?.error || 'Checkout failed. Please ensure you are logged in or try again.';
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleCreateOrder} className="space-y-6">
            {error && (
                <div className="rounded-md bg-red-50 p-3 text-sm text-red-700 border border-red-200">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700">Email Address</label>
                    <input
                        type="email"
                        required
                        className="mt-1 block w-full rounded-md border-gray-300 py-3 shadow-sm focus:border-black focus:ring-black sm:text-sm border px-3"
                        value={formData.email}
                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                    />
                </div>

                <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700">Shipping Address</label>
                    <input
                        type="text"
                        required
                        className="mt-1 block w-full rounded-md border-gray-300 py-3 shadow-sm focus:border-black focus:ring-black sm:text-sm border px-3"
                        value={formData.address}
                        onChange={e => setFormData({ ...formData, address: e.target.value })}
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">City</label>
                    <input
                        type="text"
                        required
                        className="mt-1 block w-full rounded-md border-gray-300 py-3 shadow-sm focus:border-black focus:ring-black sm:text-sm border px-3"
                        value={formData.city}
                        onChange={e => setFormData({ ...formData, city: e.target.value })}
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Postal Code</label>
                    <input
                        type="text"
                        className="mt-1 block w-full rounded-md border-gray-300 py-3 shadow-sm focus:border-black focus:ring-black sm:text-sm border px-3"
                        value={formData.postalCode}
                        onChange={e => setFormData({ ...formData, postalCode: e.target.value })}
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Branch</label>
                    <select
                        required
                        className="mt-1 block w-full rounded-md border-gray-300 py-3 shadow-sm focus:border-black focus:ring-black sm:text-sm border px-3"
                        value={formData.branch}
                        onChange={e => setFormData({ ...formData, branch: e.target.value })}
                    >
                        <option value="Harare">Harare</option>
                        <option value="Bulawayo">Bulawayo</option>
                    </select>
                </div>
            </div>

            <div className="border-t pt-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Payment Method</h3>
                <div className="grid grid-cols-3 gap-4">
                    {['ecocash', 'onemoney', 'bank'].map(method => (
                        <div
                            key={method}
                            onClick={() => setFormData({ ...formData, method })}
                            className={`cursor-pointer rounded-lg border p-4 text-center text-sm font-medium capitalize ${formData.method === method
                                ? 'border-black bg-black text-white'
                                : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                                }`}
                        >
                            {method}
                        </div>
                    ))}
                </div>

                {(formData.method === 'ecocash' || formData.method === 'onemoney') && (
                    <div className="mt-4">
                        <label className="block text-sm font-medium text-gray-700">Mobile Number</label>
                        <input
                            type="tel"
                            required
                            placeholder="077..."
                            className="mt-1 block w-full rounded-md border-gray-300 py-3 shadow-sm focus:border-black focus:ring-black sm:text-sm border px-3"
                            value={formData.phone}
                            onChange={e => setFormData({ ...formData, phone: e.target.value })}
                        />
                    </div>
                )}
            </div>

            <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center rounded-full bg-green-600 px-6 py-4 text-base font-bold text-white shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {loading ? <Loader2 className="animate-spin h-5 w-5" /> : `Pay $${(subtotal + 10).toFixed(2)}`}
            </button>

            <p className="text-xs text-center text-gray-500 mt-2">
                Secure payment processed by Paynow Zimbabwe.
            </p>
        </form>
    );
}
