import { bootstrapApplication } from '@angular/platform-browser';
import { ShopComponent } from './app/storefront/shop';

bootstrapApplication(ShopComponent).catch((error: unknown) => console.error(error));
