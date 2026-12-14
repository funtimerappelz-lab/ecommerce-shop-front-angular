import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-cart-line',
  standalone: true,
  templateUrl: './cart-line.component.html',
  styleUrl: './cart-line.component.css'
})
export class CartLineComponent {
  @Input({ required: true }) line!: any;

  @Input({ required: true }) money!: (amount: number) => string;

  @Output() quantityChange = new EventEmitter<{
    productId: number;
    amount: number;
  }>();

  @Output() remove = new EventEmitter<number>();

  changeQuantity(amount: number): void {
    this.quantityChange.emit({
      productId: this.line.product.id,
      amount
    });
  }

  removeLine(): void {
    this.remove.emit(this.line.product.id);
  }
}