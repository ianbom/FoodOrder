<?php

namespace App\Listeners;

use App\Events\OrderPaid;
use App\Mail\OrderConfirmationMail;
use App\Services\WhatsAppService;
use Illuminate\Support\Facades\Mail;

class SendOrderNotification
{
    public function __construct(
        protected WhatsAppService $whatsAppService,
    ) {}

    public function handle(OrderPaid $event): void
    {
        $order = $event->order;

        if (filled($order->customer_email)) {
            Mail::to($order->customer_email)->send(new OrderConfirmationMail($order));
        }

        if (filled($order->customer_phone)) {
            $this->whatsAppService->sendOrderPaidMessage($order);
        }
    }
}
