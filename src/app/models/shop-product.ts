export interface ShopProduct {
  id: number;
  name: string;
  category: string;
  subcategory?: string;
  price: number;
  image: string;
  color: string;
  badge?: string;
  detail: string;
  rating: number;
  reviews: number;
}
