export function toNumber(value: number | string): number {
    return typeof value === 'number' ? value : Number.parseFloat(value);
}

export function formatCurrency(value: number | string): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(toNumber(value));
}
