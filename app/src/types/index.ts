export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'sri-lankan' | 'seafood' | 'vegetarian' | 'desserts' | 'beverages';
  image: string;
  popular?: boolean;
  available?: boolean;
}

export interface CartItem extends MenuItem {
  quantity: number;
}

export interface CustomerInfo {
  fullName: string;
  phone: string;
  address: string;
  instructions?: string;
}

export interface DeliveryInfo {
  distance: number;
  available: boolean;
  fee: number;
}

export interface DeliverySettings {
  charge_type: 'fixed' | 'percentage';
  fixed_amount: number;
  percentage: number;
}

export interface User {
  id: number;
  username: string;
  role: 'admin' | 'user';
  token: string;
}

export interface Order {
  id: string;
  userId?: number;
  items: CartItem[];
  customer: CustomerInfo;
  delivery: DeliveryInfo;
  total: number;
  status: 'pending' | 'Parcel for Delivery' | 'confirmed' | 'preparing' | 'out-for-delivery' | 'delivered' | 'success' | 'failed';
  receive_status?: 'pending' | 'received' | 'not-received';
  orderType: 'pickup' | 'delivery';
  createdAt: Date;
}

export interface Notice {
  id: string;
  message: string;
  type: 'offer' | 'info' | 'alert';
  active: boolean;
}

export interface Testimonial {
  id: string;
  name: string;
  location: string;
  rating: number;
  text: string;
  avatar: string;
}
