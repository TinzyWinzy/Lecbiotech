export interface User {
    _id: string;
    name: string;
    email: string;
    role: 'user' | 'admin';
}

export interface Product {
    _id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    stock: number;
    photo?: string;
    user?: string;
    createdAt?: string;
}

export interface OrderItem {
    product: string | Product;
    qty: number;
    name?: string;
    image?: string;
    price?: number;
}

export interface ShippingAddress {
    address: string;
    city: string;
    postalCode: string;
    country: string;
}

export interface Order {
    _id: string;
    user: string | User;
    orderItems: OrderItem[];
    shippingAddress: ShippingAddress;
    paymentMethod: string;
    paymentResult?: {
        id: string;
        status: string;
        update_time: string;
        email_address: string;
    };
    itemsPrice: number;
    taxPrice: number;
    shippingPrice: number;
    totalPrice: number;
    isPaid: boolean;
    paidAt?: string;
    isDelivered: boolean;
    deliveredAt?: string;
    createdAt: string;
    status?: string;
}

export interface ApiResponse<T = any> {
    success: boolean;
    count?: number;
    pagination?: any;
    data: T;
}
