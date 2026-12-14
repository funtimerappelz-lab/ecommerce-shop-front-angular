import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-success-alert',
  standalone: true,
  templateUrl: './success-alert.component.html',
  styleUrl: './success-alert.component.css'
})
export class SuccessAlertComponent {
  @Input({ required: true }) customerName!: string;
  @Input({ required: true }) orderId!: string;
  @Input({ required: true }) customerEmail!: string;
  @Input({ required: true }) orderTotal!: number;
  @Input({ required: true }) money!: (amount: number) => string;

  @Output() continueShopping = new EventEmitter<void>();
}