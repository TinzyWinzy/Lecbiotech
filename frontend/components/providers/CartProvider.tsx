'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface CartItem {
    product: string; // Product ID
    name: string;
    price: number;
    qty: number;
    image?: string;
    countInStock: number;
}

interface CartContextType {
    cartItems: CartItem[];
    addToCart: (item: CartItem) => void;
    removeFromCart: (id: string) => void;
    updateQty: (id: string, qty: number) => void;
    clearCart: () => void;
    subtotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
    const [cartItems, setCartItems] = useState<CartItem[]>([]);

    // Load cart from local storage on mount
    useEffect(() => {
        const savedCart = localStorage.getItem('cartItems');
        if (savedCart) {
            try {
                setCartItems(JSON.parse(savedCart));
            } catch (e) {
                console.error('Failed to parse cart items', e);
            }
        }
    }, []);

    // Save cart to local storage whenever it changes (debounced slightly or just direct)
    useEffect(() => {
        localStorage.setItem('cartItems', JSON.stringify(cartItems));
    }, [cartItems]);

    const addToCart = (item: CartItem) => {
        setCartItems((prev) => {
            const existItem = prev.find((x) => x.product === item.product);
            if (existItem) {
                return prev.map((x) =>
                    x.product === existItem.product ? item : x
                );
            } else {
                return [...prev, item];
            }
        });
    };

    const removeFromCart = (id: string) => {
        setCartItems((prev) => prev.filter((x) => x.product !== id));
    };

    const updateQty = (id: string, qty: number) => {
        setCartItems((prev) =>
            prev.map((item) =>
                item.product === id ? { ...item, qty } : item
            )
        );
    };

    const clearCart = () => {
        setCartItems([]);
    };

    const subtotal = cartItems.reduce((acc, item) => acc + item.qty * item.price, 0);

    return (
        <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateQty, clearCart, subtotal }}>
            {children}
        </CartContext.Provider>
    );
}

export const useCart = () => {
    const context = useContext(CartContext);
    if (context === undefined) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};
