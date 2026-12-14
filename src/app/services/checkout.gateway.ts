import { Injectable } from '@angular/core';

export interface CheckoutLine { productId: number; name: string; quantity: number; unitPrice: number; }
export interface CheckoutOrder { id: string; date: string; total: number; customer: string; }
export interface CheckoutRequest {
  customer: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
  items: CheckoutLine[];
  subtotal: number;
  shipping: number;
  total: number;
}

/** Demo gateway boundary. Replace its implementation with an API call when the commerce API is ready. */
@Injectable({ providedIn: 'root' })
export class CheckoutGateway {
  async submitOrder(request: CheckoutRequest): Promise<CheckoutOrder> {
    if (!request.items.length || request.total < 0) throw new Error('The cart cannot be submitted.');
    return {
      id: `MM-${Date.now().toString(36).toUpperCase()}`,
      date: new Date().toISOString().slice(0, 10),
      total: request.total,
      customer: request.customer,
    };
  }
}

