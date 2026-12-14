import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-purchase-form',
  standalone: true,
  templateUrl: './purchase-form.component.html',
  styleUrl: './purchase-form.component.css'
})
export class PurchaseFormComponent {
  @Input({ required: true }) total!: number;
  @Input({ required: true }) money!: (amount: number) => string;

  @Input() checkoutName = '';
  @Input() checkoutEmail = '';
  @Input() checkoutAddress = '';
  @Input() checkoutCity = '';
  @Input() checkoutPostal = '';

  @Input() orderSubmitting = false;

  @Output() checkoutNameChange = new EventEmitter<string>();
  @Output() checkoutEmailChange = new EventEmitter<string>();
  @Output() checkoutAddressChange = new EventEmitter<string>();
  @Output() checkoutCityChange = new EventEmitter<string>();
  @Output() checkoutPostalChange = new EventEmitter<string>();

  @Output() placeOrder = new EventEmitter<void>();
  @Output() close = new EventEmitter<void>();

  updateName(value: string) {
    this.checkoutNameChange.emit(value);
  }

  updateEmail(value: string) {
    this.checkoutEmailChange.emit(value);
  }

  updateAddress(value: string) {
    this.checkoutAddressChange.emit(value);
  }

  updateCity(value: string) {
    this.checkoutCityChange.emit(value);
  }

  updatePostal(value: string) {
    this.checkoutPostalChange.emit(value);
  }
}