import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { CartItem } from '@/types/customer';

type AddCartPayload = {
    product_id: number;
    name: string;
    image_path: string | null;
    unit_price: number;
    quantity?: number;
    notes?: string;
};

type CartState = {
    items: CartItem[];
    orderNotes: string;
    addItem: (payload: AddCartPayload) => void;
    updateQuantity: (key: string, quantity: number) => void;
    removeItem: (key: string) => void;
    setItemNotes: (key: string, notes: string) => void;
    setOrderNotes: (notes: string) => void;
    clearCart: () => void;
    productQuantity: (productId: number) => number;
    subtotal: () => number;
    itemCount: () => number;
};

const normalizeNotes = (notes?: string): string => notes?.trim().toLowerCase() ?? '';

export const useCartStore = create<CartState>()(
    persist(
        (set, get) => ({
            items: [],
            orderNotes: '',
            addItem: (payload) =>
                set((state) => {
                    const notes = payload.notes?.trim() ?? '';
                    const index = state.items.findIndex(
                        (item) =>
                            item.product_id === payload.product_id &&
                            normalizeNotes(item.notes) === normalizeNotes(notes),
                    );

                    if (index >= 0) {
                        const nextItems = [...state.items];
                        nextItems[index] = {
                            ...nextItems[index],
                            quantity: nextItems[index].quantity + (payload.quantity ?? 1),
                        };

                        return { items: nextItems };
                    }

                    return {
                        items: [
                            ...state.items,
                            {
                                key: `${payload.product_id}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                                product_id: payload.product_id,
                                name: payload.name,
                                image_path: payload.image_path,
                                quantity: payload.quantity ?? 1,
                                unit_price: payload.unit_price,
                                notes,
                            },
                        ],
                    };
                }),
            updateQuantity: (key, quantity) =>
                set((state) => ({
                    items:
                        quantity <= 0
                            ? state.items.filter((item) => item.key !== key)
                            : state.items.map((item) =>
                                  item.key === key ? { ...item, quantity } : item,
                              ),
                })),
            removeItem: (key) =>
                set((state) => ({
                    items: state.items.filter((item) => item.key !== key),
                })),
            setItemNotes: (key, notes) =>
                set((state) => {
                    const current = state.items.find((item) => item.key === key);

                    if (!current) {
                        return state;
                    }

                    const normalizedNotes = notes.trim();

                    const mergeTarget = state.items.find(
                        (item) =>
                            item.key !== key &&
                            item.product_id === current.product_id &&
                            normalizeNotes(item.notes) === normalizeNotes(normalizedNotes),
                    );

                    if (!mergeTarget) {
                        return {
                            items: state.items.map((item) =>
                                item.key === key ? { ...item, notes: normalizedNotes } : item,
                            ),
                        };
                    }

                    return {
                        items: state.items
                            .filter((item) => item.key !== key)
                            .map((item) =>
                                item.key === mergeTarget.key
                                    ? { ...item, quantity: item.quantity + current.quantity }
                                    : item,
                            ),
                    };
                }),
            setOrderNotes: (notes) => set({ orderNotes: notes }),
            clearCart: () => set({ items: [], orderNotes: '' }),
            productQuantity: (productId) =>
                get()
                    .items.filter((item) => item.product_id === productId)
                    .reduce((total, item) => total + item.quantity, 0),
            subtotal: () =>
                get().items.reduce((total, item) => total + item.unit_price * item.quantity, 0),
            itemCount: () => get().items.reduce((total, item) => total + item.quantity, 0),
        }),
        {
            name: 'food-order-cart',
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({
                items: state.items,
                orderNotes: state.orderNotes,
            }),
        },
    ),
);
