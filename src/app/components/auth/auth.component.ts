import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-auth',
  standalone: true,
  templateUrl: './auth.component.html',
  styleUrl: './auth.component.css'
})
export class AuthComponent {
  @Input({ required: true }) authMode!: 'create' | 'signin';

  @Input() authName = '';
  @Input() authEmail = '';
  @Input() authPassword = '';
  @Input() authMessage = '';

  @Output() authNameChange = new EventEmitter<string>();
  @Output() authEmailChange = new EventEmitter<string>();
  @Output() authPasswordChange = new EventEmitter<string>();

  @Output() authenticate = new EventEmitter<void>();
  @Output() close = new EventEmitter<void>();
  @Output() switchMode = new EventEmitter<void>();

  updateName(value: string): void {
    this.authNameChange.emit(value);
  }

  updateEmail(value: string): void {
    this.authEmailChange.emit(value);
  }

  updatePassword(value: string): void {
    this.authPasswordChange.emit(value);
  }
}