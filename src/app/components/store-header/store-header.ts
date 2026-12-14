import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import type { ShopComponent } from '../../storefront/shop';

@Component({ selector: 'app-store-header', standalone: true, imports: [CommonModule], templateUrl: './store-header.html', styleUrl: './store-header.css' })
export class StoreHeaderComponent { @Input({ required: true }) store!: ShopComponent; }
