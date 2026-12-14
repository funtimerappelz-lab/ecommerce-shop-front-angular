import { Component, computed, inject, signal, ViewEncapsulation } from '@angular/core';
import { CheckoutGateway, CheckoutOrder } from '../services/checkout.gateway';
import { ShopProduct } from '../models/shop-product';
import { StoreHeaderComponent } from '../components/store-header/store-header';
import { StoreMainComponent } from '../components/store-main/store-main';
import { SuccessAlertComponent } from '../components/success-alert/success-alert.component';
import { PurchaseFormComponent } from '../components/purchase-form/purchase-form.component';
import { CartLineComponent } from '../components/cart-line/cart-line.component';
// import { CartLineComponent } from './cart-line/cart-line.component';
// import { PurchaseFormComponent } from './purchase-form/purchase-form.component';
// import { SuccessAlertComponent } from './success-alert/success-alert.component';
import { AuthComponent } from '../components/auth/auth.component';
interface CartEntry { productId: number; quantity: number; }
type ShopOrder = CheckoutOrder;
type ShopRole = 'admin' | 'manager' | 'customer';
interface ShopCustomer { name: string; email: string; role: ShopRole; }
interface ShopAccount extends ShopCustomer { password: string; }

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [StoreHeaderComponent, StoreMainComponent, CartLineComponent, PurchaseFormComponent, SuccessAlertComponent, AuthComponent],
  templateUrl: './shop.html',
  styleUrl: './shop.css', encapsulation: ViewEncapsulation.None,
})
export class ShopComponent {
 readonly self = this;
  private readonly checkoutGateway = inject(CheckoutGateway);
  readonly currentYear = new Date().getFullYear();
  readonly categories = signal<string[]>(this.readStored('morrow-categories', ['Home', 'Lighting', 'Seating', 'Textiles', 'Accessories']));
  readonly subcategories = signal<Record<string,string[]>>(this.readStored('morrow-subcategories', {}));
  readonly products = signal<ShopProduct[]>(this.readStored('morrow-products', [
    {id:1,name:'Arc Table Light',category:'Lighting',price:118,image:'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1000&q=85',color:'#e7e1d7',badge:'Bestseller',detail:'Powder-coated steel · Warm white',rating:4.8,reviews:216},
    {id:2,name:'Form Bar Stool',category:'Seating',price:420,image:'https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=1000&q=85',color:'#d8d7cd',badge:'New',detail:'Solid ash · Natural linen',rating:4.7,reviews:89},
    {id:3,name:'Sunday Ceramic Plate Set',category:'Home',price:64,image:'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1000&q=85',color:'#e9e0d5',detail:'Hand-finished stoneware',rating:4.5,reviews:134},
    {id:4,name:'Daylight Leather Bag',category:'Accessories',price:42,image:'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1000&q=85',color:'#ded8cc',detail:'Soft leather · Everyday carry',rating:4.6,reviews:207},
    {id:5,name:'Soft Edge Throw',category:'Textiles',price:96,image:'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=85',color:'#e5ddd0',detail:'Organic cotton · Oat',rating:4.8,reviews:176},
    {id:6,name:'Still Life Wall Clock',category:'Home',price:78,image:'https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?auto=format&fit=crop&w=1000&q=85',color:'#d9ded8',detail:'Oak veneer · Quiet movement',rating:4.4,reviews:63},
    {id:7,name:'Pebble Glasses',category:'Accessories',price:54,image:'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=1000&q=85',color:'#e6ded1',badge:'Almost gone',detail:'Acetate · Soft tortoise',rating:4.7,reviews:312},
    {id:8,name:'Gather Side Table',category:'Seating',price:285,image:'https://images.unsplash.com/photo-1499933374294-4584851497cc?auto=format&fit=crop&w=1000&q=85',color:'#dad9ce',detail:'Solid oak · Hand-oiled finish',rating:4.9,reviews:55},
  ]));
  readonly search = signal('');
  readonly activeCategory = signal('All');
  readonly sort = signal('featured');
  readonly priceRange = signal('any');
  readonly showSavedOnly = signal(false);
  readonly quickView = signal<ShopProduct|null>(null);
  readonly detailQuantity = signal(1);
  readonly quantityOptions = [1,2,3,4,5];
  readonly cartOpen = signal(false);
  readonly checkoutOpen = signal(false);
  readonly authOpen = signal(false);
  readonly authMode = signal<'signin'|'create'>('signin');
  readonly authName = signal('');
  readonly authEmail = signal('');
  readonly authPassword = signal('');
  readonly authMessage = signal('');
  readonly currentUser = signal<ShopCustomer|null>(this.readStored('morrow-customer', null));
  readonly accounts = signal<ShopAccount[]>(this.readStored('morrow-accounts', [{name:'Morrow Admin',email:'admin@morrow.market',password:'morrow-admin',role:'admin'}]));
  readonly adminOpen = signal(false);
  readonly adminTab = signal<'products'|'categories'|'subcategories'|'accounts'>('products');
  readonly newCategory = signal('');
  readonly subcategoryParent = signal('Home');
  readonly newSubcategory = signal('');
  readonly newProductName = signal('');
  readonly newProductCategory = signal('Home');
  readonly newProductSubcategory = signal('');
  readonly newProductPrice = signal(0);
  readonly newProductImage = signal('');
  readonly newProductDetail = signal('');
  readonly orderSubmitting = signal(false);
  readonly cart = signal<CartEntry[]>(this.readStored('morrow-cart', []));
  readonly savedIds = signal<number[]>(this.readStored('morrow-saved', []));
  readonly orders = signal<ShopOrder[]>(this.readStored('morrow-orders', []));
  readonly lastOrder = signal<ShopOrder | null>(null);
  readonly orderComplete = signal(false);
  readonly checkoutName = signal('');
  readonly checkoutEmail = signal('');
  readonly checkoutAddress = signal('');
  readonly checkoutCity = signal('');
  readonly checkoutPostal = signal('');
  readonly toast = signal('');
  readonly visibleProducts = computed(() => {
    const query=this.search().trim().toLowerCase();
    let result=this.products().filter(product => (this.activeCategory()==='All' || product.category===this.activeCategory()) && (!this.activeSubcategory() || product.subcategory===this.activeSubcategory()) && (!this.showSavedOnly() || this.savedIds().includes(product.id)) && (this.priceRange()==='any'||(this.priceRange()==='under-75'&&product.price<75)||(this.priceRange()==='75-200'&&product.price>=75&&product.price<=200)||(this.priceRange()==='over-200'&&product.price>200)) && (!query || `${product.name} ${product.category} ${product.subcategory??''} ${product.detail} ${product.badge??''}`.toLowerCase().includes(query)));
    if(this.sort()==='price-low')result=[...result].sort((a,b)=>a.price-b.price);
    if(this.sort()==='price-high')result=[...result].sort((a,b)=>b.price-a.price);
    if(this.sort()==='name')result=[...result].sort((a,b)=>a.name.localeCompare(b.name));
    return result;
  });
  readonly cartLines = computed(() => this.cart().map(entry => ({product:this.products().find(product=>product.id===entry.productId)!,quantity:entry.quantity})).filter(line=>!!line.product));
  readonly cartCount = computed(() => this.cart().reduce((sum,line)=>sum+line.quantity,0));
  readonly savedCount = computed(() => this.savedIds().length);
  readonly subtotal = computed(() => this.cartLines().reduce((sum,line)=>sum+line.product.price*line.quantity,0));
  readonly shipping = computed(() => this.subtotal()===0 || this.subtotal()>=80 ? 0 : 7);
  readonly total = computed(() => this.subtotal()+this.shipping());
  readonly shippingProgress = computed(() => Math.min(100,(this.subtotal()/80)*100));
  readonly shippingMessage = computed(() => this.subtotal()>=80 ? 'You have complimentary shipping.' : `${this.money(80-this.subtotal())} away from complimentary shipping.`);

  readonly activeSubcategory = signal('');
  isAdmin():boolean { return this.currentUser()?.role==='admin'; }
  isManager():boolean { return this.currentUser()?.role==='manager'; }
  subcategoriesFor(category:string):string[] { return this.subcategories()[category]??[]; }
  hasSubcategories():boolean { return Object.values(this.subcategories()).some(items=>items.length>0); }
  categoryCount(category:string,subcategory?:string):number { return this.products().filter(product=>product.category===category&&(!subcategory||product.subcategory===subcategory)).length; }
  addCategory():void {
    if(!this.isAdmin())return;
    const name=this.newCategory().trim();
    if(!name)return;
    if(this.categories().some(item=>item.toLowerCase()===name.toLowerCase())){this.showToast('That category already exists.');return;}
    const next=[...this.categories(),name];this.categories.set(next);this.writeStored('morrow-categories',next);this.newCategory.set('');this.showToast('Category added.');
  }
  addSubcategory():void {
    if(!this.isAdmin())return;
    const name=this.newSubcategory().trim(),parent=this.subcategoryParent();
    if(!name||!this.categories().includes(parent))return;
    if(this.subcategoriesFor(parent).some(item=>item.toLowerCase()===name.toLowerCase())){this.showToast('That subcategory already exists.');return;}
    const next={...this.subcategories(),[parent]:[...this.subcategoriesFor(parent),name]};this.subcategories.set(next);this.writeStored('morrow-subcategories',next);this.newSubcategory.set('');this.showToast('Subcategory added.');
  }
  addProduct():void {
    if(!this.isAdmin()&&!this.isManager())return;
    const name=this.newProductName().trim(),category=this.newProductCategory(),price=this.newProductPrice(),detail=this.newProductDetail().trim();
    if(!name||!detail||price<=0||!this.categories().includes(category)||!this.newProductImage().startsWith('data:image/')){this.showToast('Complete the fields and upload an image from your PC.');return;}
    const product:ShopProduct={id:Math.max(0,...this.products().map(item=>item.id))+1,name,category,subcategory:this.newProductSubcategory()||undefined,price,image:this.newProductImage(),color:'#e8eefb',detail,rating:0,reviews:0,badge:'New'};
    const next=[product,...this.products()];this.products.set(next);this.writeStored('morrow-products',next);this.newProductName.set('');this.newProductDetail.set('');this.newProductPrice.set(0);this.newProductImage.set('');this.newProductSubcategory.set('');this.showToast('Product added to the catalog.');
  }
  selectProductImage(event:Event):void {
    if(!this.isAdmin()&&!this.isManager())return;
    const input=event.target as HTMLInputElement,file=input.files?.[0];
    if(!file)return;
    if(!file.type.startsWith('image/')){this.showToast('Choose an image file.');input.value='';return;}
    if(file.size>10_000_000){this.showToast('Choose an image smaller than 10 MB.');input.value='';return;}
    const reader=new FileReader();
    reader.onload=()=>{
      if(typeof reader.result!=='string')return;
      const image=new Image();
      image.onload=()=>{
        const scale=Math.min(1,1200/Math.max(image.width,image.height));
        const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
        const context=canvas.getContext('2d');
        if(!context){this.showToast('Could not process that image.');return;}
        context.drawImage(image,0,0,canvas.width,canvas.height);
        const compressed=canvas.toDataURL('image/jpeg',0.78);
        if(compressed.length>1_500_000){this.showToast('That image is still too large after resizing. Choose a smaller one.');input.value='';return;}
        this.newProductImage.set(compressed);this.showToast('Image ready to add.');
      };
      image.onerror=()=>this.showToast('Could not open that image. Choose another file.');
      image.src=reader.result;
    };
    reader.onerror=()=>this.showToast('Could not read that image. Try another file.');
    reader.readAsDataURL(file);
  }
  removeProduct(id:number):void {
    if(!this.isAdmin())return;
    const next=this.products().filter(product=>product.id!==id);this.products.set(next);this.writeStored('morrow-products',next);
    const cart=this.cart().filter(line=>line.productId!==id);this.cart.set(cart);this.writeStored('morrow-cart',cart);this.showToast('Product removed.');
  }
  setRole(email:string,role:ShopRole):void {
    if(!this.isAdmin()||email==='admin@morrow.market')return;
    const next=this.accounts().map(account=>account.email===email?{...account,role}:account);this.accounts.set(next);this.writeStored('morrow-accounts',next);
    if(this.currentUser()?.email===email){const user=next.find(account=>account.email===email);if(user){const session:ShopCustomer={name:user.name,email:user.email,role:user.role};this.currentUser.set(session);this.writeStored('morrow-customer',session);}}
    this.showToast('Account role updated.');
  }
  openAuth():void { this.authOpen.set(true);this.authMessage.set('');this.authMode.set('signin'); }
  closeAuth():void { this.authOpen.set(false);this.authMessage.set('');this.authPassword.set(''); }
  switchAuthMode():void { this.authMode.update(mode=>mode==='signin'?'create':'signin');this.authMessage.set(''); }
  authenticate():void {
    const email=this.authEmail().trim().toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||this.authPassword().length<4){this.authMessage.set('Enter a valid email and a password of at least 4 characters.');return;}
    let account=this.accounts().find(user=>user.email===email);
    if(this.authMode()==='create'){
      const name=this.authName().trim();
      if(!name){this.authMessage.set('Enter your name to create an account.');return;}
      if(account){this.authMessage.set('An account with this email already exists. Sign in instead.');return;}
      account={name,email,password:this.authPassword(),role:'customer'};
      this.accounts.update(items=>[...items,account!]);this.writeStored('morrow-accounts',this.accounts());
    }else if(!account||account.password!==this.authPassword()){
      this.authMessage.set('Email or password is incorrect.');return;
    }
    const customer:ShopCustomer={name:account.name,email:account.email,role:account.role};this.currentUser.set(customer);this.writeStored('morrow-customer',customer);this.checkoutName.set(customer.name);this.checkoutEmail.set(email);this.closeAuth();this.showToast(`Signed in as ${customer.role}.`);
  }
  signOut():void { this.currentUser.set(null);this.adminOpen.set(false);this.writeStored('morrow-customer',null);this.showToast('Signed out.'); }
  chooseCategory(category:string):void { this.activeCategory.set(category);this.activeSubcategory.set(''); this.showSavedOnly.set(false); this.scrollToProducts(); }
  chooseSubcategory(category:string,subcategory:string):void { this.activeCategory.set(category);this.activeSubcategory.set(subcategory);this.showSavedOnly.set(false);this.scrollToProducts(); }
  toggleSavedView():void { this.showSavedOnly.update(value=>!value);this.activeCategory.set('All');this.activeSubcategory.set('');this.scrollToProducts(); }
  openProductDetails(product:ShopProduct):void { this.quickView.set(product);this.detailQuantity.set(1); }
  closeProductDetails():void { this.quickView.set(null); }
  addFromDetails():void { const product=this.quickView();if(!product)return;this.addToBag(product,this.detailQuantity());this.quickView.set(null); }
  scrollToProducts():void { document.getElementById('collection')?.scrollIntoView({behavior:'smooth'}); }
  scrollToTop():void { window.scrollTo({top:0,behavior:'smooth'}); }
  resetFilters():void { this.search.set('');this.activeCategory.set('All');this.activeSubcategory.set('');this.showSavedOnly.set(false);this.priceRange.set('any');this.sort.set('featured'); }
  isSaved(id:number):boolean { return this.savedIds().includes(id); }
  toggleSaved(id:number):void { const next=this.isSaved(id)?this.savedIds().filter(value=>value!==id):[...this.savedIds(),id];this.savedIds.set(next);this.writeStored('morrow-saved',next);this.showToast(this.isSaved(id)?'Saved for later.':'Added to your saved pieces.'); }
  addToBag(product:ShopProduct,quantity=1):void { const line=this.cart().find(item=>item.productId===product.id);const next=line?this.cart().map(item=>item.productId===product.id?{...item,quantity:item.quantity+quantity}:item):[...this.cart(),{productId:product.id,quantity}];this.cart.set(next);this.writeStored('morrow-cart',next);this.showToast(`${product.name} added to your bag.`); }
  changeQuantity(productId:number,change:number):void { const next=this.cart().map(line=>line.productId===productId?{...line,quantity:line.quantity+change}:line).filter(line=>line.quantity>0);this.cart.set(next);this.writeStored('morrow-cart',next); }
  removeFromBag(productId:number):void { const next=this.cart().filter(line=>line.productId!==productId);this.cart.set(next);this.writeStored('morrow-cart',next); }
  startCheckout():void { if(!this.cart().length)return;this.cartOpen.set(false);this.orderComplete.set(false);if(this.currentUser()){this.checkoutName.set(this.currentUser()!.name);this.checkoutEmail.set(this.currentUser()!.email);}this.checkoutOpen.set(true); }
  placeOrder():void {
    if(this.orderSubmitting()||!this.checkoutName().trim()||!this.checkoutEmail().includes('@')||!this.checkoutAddress().trim()||!this.checkoutCity().trim()||!this.checkoutPostal().trim()||!this.cart().length)return;
    this.orderSubmitting.set(true);
    this.checkoutGateway.submitOrder({customer:this.checkoutName().trim(),email:this.checkoutEmail().trim(),address:this.checkoutAddress().trim(),city:this.checkoutCity().trim(),postalCode:this.checkoutPostal().trim(),items:this.cartLines().map(line=>({productId:line.product.id,name:line.product.name,quantity:line.quantity,unitPrice:line.product.price})),subtotal:this.subtotal(),shipping:this.shipping(),total:this.total()}).then(order=>{
      this.lastOrder.set(order);this.orders.update(items=>[order,...items]);this.writeStored('morrow-orders',this.orders());this.cart.set([]);this.writeStored('morrow-cart',[]);this.orderComplete.set(true);
    }).catch(()=>this.showToast('We could not place your demo order. Please try again.')).finally(()=>this.orderSubmitting.set(false));
  }
  finishCheckout():void { this.checkoutOpen.set(false);this.orderComplete.set(false);this.scrollToTop(); }
  money(amount:number):string { return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(amount); }
  showToast(message:string):void { this.toast.set(message);setTimeout(()=>{if(this.toast()===message)this.toast.set('');},2600); }
  private readStored<T>(key:string,fallback:T):T { try{const raw=localStorage.getItem(key);return raw?JSON.parse(raw) as T:fallback;}catch{return fallback;} }
  private writeStored(key:string,value:unknown):void { try{localStorage.setItem(key,JSON.stringify(value));}catch{/* Keep the current session usable if storage is unavailable. */} }
}

