import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ShopProduct } from '../../models/shop-product';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-card.html',
  styleUrl: './product-card.css',
})
export class ProductCardComponent {
  @Input({ required: true }) product!: ShopProduct;
  @Input() saved = false;
  @Output() favorite = new EventEmitter<number>();
  @Output() quickView = new EventEmitter<ShopProduct>();
  @Output() addToBag = new EventEmitter<ShopProduct>();
}
