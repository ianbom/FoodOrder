export type TableSession = {
    id: number;
    number: string;
};

export type ProductImage = {
    id: number;
    image_path: string;
    is_primary: boolean;
    sort_order: number;
};

export type MenuProduct = {
    id: number;
    category_id: number;
    name: string;
    description: string | null;
    price: number | string;
    is_available: boolean;
    images: ProductImage[];
    primary_image?: ProductImage | null;
};

export type MenuCategory = {
    id: number;
    name: string;
    slug: string;
    sort_order: number;
    is_active: boolean;
    products: MenuProduct[];
};

export type CartItem = {
    key: string;
    product_id: number;
    name: string;
    image_path: string | null;
    quantity: number;
    unit_price: number;
    notes: string;
};

export type CustomerOrderItem = {
    id: number;
    quantity: number;
    unit_price: number | string;
    subtotal: number | string;
    notes: string | null;
    product: {
        id: number;
        name: string;
    };
};

export type CustomerOrder = {
    id: number;
    order_code: string;
    payment_method: 'midtrans' | 'cashier';
    payment_status: 'unpaid' | 'paid' | 'failed' | 'refunded';
    status: string;
    customer_email: string | null;
    customer_phone: string | null;
    subtotal: number | string;
    tax: number | string;
    total_amount: number | string;
    table: TableSession;
    items: CustomerOrderItem[];
};
