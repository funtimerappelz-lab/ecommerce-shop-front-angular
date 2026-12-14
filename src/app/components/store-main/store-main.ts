import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import type { ShopComponent } from '../../storefront/shop';
import { ProductCardComponent } from '../product-card/product-card';

@Component({ selector: 'app-store-main', standalone: true, imports: [CommonModule, ProductCardComponent], templateUrl: './store-main.html', styleUrl: './store-main.css' })
export class StoreMainComponent { @Input({ required: true }) store!: ShopComponent; }
