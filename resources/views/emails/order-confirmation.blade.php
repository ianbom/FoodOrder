<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Konfirmasi Pesanan</title>
</head>
<body style="margin:0;padding:0;background:#FAF4EC;font-family:Inter,Arial,sans-serif;color:#2C1A0E;">
    <table width="100%" cellpadding="0" cellspacing="0" style="padding:24px 0;">
        <tr>
            <td align="center">
                <table width="620" cellpadding="0" cellspacing="0" style="max-width:620px;background:#FFFDF9;border:1px solid #E8CFA0;border-radius:16px;overflow:hidden;">
                    <tr>
                        <td style="padding:24px;background:#5C3317;color:#FFFDF9;">
                            <h1 style="margin:0;font-size:22px;line-height:1.3;">Pesanan Anda Terkonfirmasi</h1>
                            <p style="margin:8px 0 0;font-size:14px;opacity:.95;">Kode pesanan: <strong>#{{ $order->order_code }}</strong></p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:24px;">
                            <p style="margin:0 0 12px;font-size:14px;">Halo, pembayaran pesanan meja <strong>{{ $order->table->table_number }}</strong> sudah kami terima.</p>
                            <p style="margin:0 0 20px;font-size:14px;">Pesanan Anda sedang dipersiapkan. Berikut ringkasan item:</p>

                            <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
                                @foreach($order->items as $item)
                                    <tr>
                                        <td style="padding:10px 0;border-bottom:1px solid #E8CFA0;">
                                            <div style="font-size:14px;font-weight:600;">{{ $item->product->name }}</div>
                                            <div style="font-size:13px;color:#7B4A22;">{{ $item->quantity }} x Rp {{ number_format((float) $item->unit_price, 0, ',', '.') }}</div>
                                        </td>
                                        <td style="padding:10px 0;border-bottom:1px solid #E8CFA0;text-align:right;font-size:14px;font-weight:600;">
                                            Rp {{ number_format((float) $item->subtotal, 0, ',', '.') }}
                                        </td>
                                    </tr>
                                @endforeach
                            </table>

                            <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:16px;">
                                <tr>
                                    <td style="padding:4px 0;font-size:14px;color:#7B4A22;">Subtotal</td>
                                    <td style="padding:4px 0;font-size:14px;text-align:right;">Rp {{ number_format((float) $order->subtotal, 0, ',', '.') }}</td>
                                </tr>
                                <tr>
                                    <td style="padding:4px 0;font-size:14px;color:#7B4A22;">Pajak (11%)</td>
                                    <td style="padding:4px 0;font-size:14px;text-align:right;">Rp {{ number_format((float) $order->tax, 0, ',', '.') }}</td>
                                </tr>
                                <tr>
                                    <td style="padding:8px 0;font-size:16px;font-weight:700;">Total</td>
                                    <td style="padding:8px 0;font-size:16px;font-weight:700;text-align:right;">Rp {{ number_format((float) $order->total_amount, 0, ',', '.') }}</td>
                                </tr>
                            </table>

                            <p style="margin:20px 0 0;font-size:13px;color:#7B4A22;">Terima kasih sudah memesan bersama kami.</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
