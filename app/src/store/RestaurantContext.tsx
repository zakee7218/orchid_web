import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import type { MenuItem, CartItem, CustomerInfo, DeliveryInfo, Notice, Order, DeliverySettings, User } from '@/types';

interface RestaurantContextType {
  // Auth
  user: User | null;
  setUser: (user: User | null) => void;
  logout: () => void;

  // Cart
  cart: CartItem[];
  addToCart: (item: MenuItem) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;

  // Menu
  menuItems: MenuItem[];
  addMenuItem: (item: Omit<MenuItem, 'id'>) => Promise<void>;
  updateMenuItem: (id: string, item: Partial<MenuItem>) => void;
  deleteMenuItem: (id: string) => void;
  selectedCategory: string;
  setSelectedCategory: (id: string) => void;

  // Notices
  notices: Notice[];
  fetchAllNotices: () => Promise<void>;
  addNotice: (notice: Omit<Notice, 'id'>) => Promise<void>;
  updateNotice: (id: string, notice: Partial<Notice>) => Promise<void>;
  removeNotice: (id: string) => Promise<void>;

  // Delivery Settings
  deliverySettings: DeliverySettings;
  updateDeliverySettings: (settings: DeliverySettings) => Promise<void>;

  // Checkout
  customerInfo: CustomerInfo;
  setCustomerInfo: (info: CustomerInfo) => void;
  deliveryInfo: DeliveryInfo;
  checkDelivery: (address: string) => Promise<void>;

  // Orders
  orders: Order[];
  placeOrder: (orderType: 'pickup' | 'delivery', deliveryFee: number) => Promise<Order>;
  fetchOrders: () => Promise<void>;
  updateOrderStatus: (id: string, status?: Order['status'], receive_status?: Order['receive_status']) => Promise<void>;
  deleteOrder: (id: string) => Promise<void>;
  deleteAllOrders: () => Promise<void>;

  // UI
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  showAnnouncement: boolean;
  setShowAnnouncement: (show: boolean) => void;
  currentView: 'menu' | 'checkout' | 'payment' | 'confirmation' | 'admin' | 'login' | 'orders';
  setCurrentView: (view: 'menu' | 'checkout' | 'payment' | 'confirmation' | 'admin' | 'login' | 'orders') => void;
  intendedView: string | null;
  setIntendedView: (view: string | null) => void;
}

const RestaurantContext = createContext<RestaurantContextType | undefined>(undefined);

// Fetch Helper
const API_URL = 'http://localhost:5000/api';

export function RestaurantProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('orchid_user');
    return saved ? JSON.parse(saved) : null;
  });

  const logout = useCallback(() => {
    localStorage.removeItem('orchid_user');
    setUser(null);
    setCurrentView('menu');
  }, []);

  useEffect(() => {
    if (user) {
      localStorage.setItem('orchid_user', JSON.stringify(user));
    }
  }, [user]);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [currentView, setCurrentView] = useState<'menu' | 'checkout' | 'payment' | 'confirmation' | 'admin' | 'login' | 'orders'>('menu');
  const [intendedView, setIntendedView] = useState<string | null>(null);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({
    fullName: '',
    phone: '',
    address: '',
    instructions: '',
  });
  const [deliveryInfo, setDeliveryInfo] = useState<DeliveryInfo>({
    distance: 0,
    available: false,
    fee: 0,
  });
  const [deliverySettings, setDeliverySettings] = useState<DeliverySettings>({
    charge_type: 'fixed',
    fixed_amount: 0,
    percentage: 0,
  });
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [orders, setOrders] = useState<Order[]>([]);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/orders`);
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    }
  }, []);

  // Fetch initial data from Backend API
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [menuRes, noticesRes, deliveryRes] = await Promise.all([
          fetch(`${API_URL}/menu`),
          fetch(`${API_URL}/notices`),
          fetch(`${API_URL}/delivery-settings`)
        ]);

        if (menuRes.ok) setMenuItems(await menuRes.json());
        if (noticesRes.ok) setNotices(await noticesRes.json());
        if (deliveryRes.ok) setDeliverySettings(await deliveryRes.json());

        // Load orders after core data
        await fetchOrders();
      } catch (error) {
        console.error('Error fetching data from API:', error);
      }
    };
    fetchData();
  }, [fetchOrders]);

  // When user is on Orders view, poll orders so delivery status updates when admin changes it (no refresh needed)
  useEffect(() => {
    if (currentView !== 'orders') return;
    const interval = setInterval(fetchOrders, 2000);
    return () => clearInterval(interval);
  }, [currentView, fetchOrders]);

  // Cart functions
  const addToCart = useCallback((item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  }, []);

  const removeFromCart = useCallback((itemId: string) => {
    setCart((prev) => prev.filter((i) => i.id !== itemId));
  }, []);

  const updateQuantity = useCallback((itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, quantity } : i))
    );
  }, [removeFromCart]);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Menu functions
  const addMenuItem = useCallback(async (item: Omit<MenuItem, 'id'>) => {
    try {
      const res = await fetch(`${API_URL}/menu`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
      });
      if (res.ok) {
        const newItem = await res.json();
        setMenuItems((prev) => [...prev, newItem]);
      }
    } catch (e) {
      console.error('Failed to add item', e);
    }
  }, []);

  const updateMenuItem = useCallback((id: string, item: Partial<MenuItem>) => {
    setMenuItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, ...item } : i))
    );
  }, []);

  const deleteMenuItem = useCallback(async (id: string) => {
    try {
      const res = await fetch(`${API_URL}/menu/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setMenuItems((prev) => prev.filter((i) => i.id !== id));
      }
    } catch (e) {
      console.error('Failed to delete item', e);
    }
  }, []);

  // Notice functions
  const fetchAllNotices = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/notices?all=true`);
      if (res.ok) {
        setNotices(await res.json());
      }
    } catch (e) {
      console.error('Failed to fetch notices', e);
    }
  }, []);

  const addNotice = useCallback(async (notice: Omit<Notice, 'id'>) => {
    try {
      const res = await fetch(`${API_URL}/notices`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(notice)
      });
      if (res.ok) {
        const newNotice = await res.json();
        setNotices((prev) => [...prev, newNotice]);
      }
    } catch (e) {
      console.error('Failed to add notice', e);
    }
  }, []);

  const updateNotice = useCallback(async (id: string, notice: Partial<Notice>) => {
    try {
      const res = await fetch(`${API_URL}/notices/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(notice)
      });
      if (res.ok) {
        const updatedNotice = await res.json();
        setNotices((prev) => prev.map((n) => (n.id === id ? { ...n, ...updatedNotice } : n)));
      }
    } catch (e) {
      console.error('Failed to update notice', e);
    }
  }, []);

  const removeNotice = useCallback(async (id: string) => {
    try {
      const res = await fetch(`${API_URL}/notices/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setNotices((prev) => prev.filter((n) => n.id !== id));
      }
    } catch (e) {
      console.error('Failed to remove notice', e);
    }
  }, []);

  const updateDeliverySettings = useCallback(async (settings: DeliverySettings) => {
    try {
      const res = await fetch(`${API_URL}/delivery-settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      if (res.ok) {
        setDeliverySettings(settings);
      }
    } catch (e) {
      console.error('Failed to update delivery settings', e);
    }
  }, []);

  // Delivery check function
  const checkDelivery = useCallback(async (_address: string) => {
    // Simulate API call to check distance
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Simulate distance calculation (random for demo)
    // Use deliverySettings
    const distance = Math.random() * 8 + 1; // 1-9 km
    const maxDistance = 6; // 6km max delivery
    const available = distance <= maxDistance;
    let fee = 0;
    if (available) {
      if (deliverySettings.charge_type === 'fixed') {
        fee = Number(deliverySettings.fixed_amount);
      } else {
        fee = (cartTotal * Number(deliverySettings.percentage)) / 100;
      }
    }

    setDeliveryInfo({ distance, available, fee });
  }, [deliverySettings, cartTotal]);

  // Place order function
  const placeOrder = useCallback(async (orderType: 'pickup' | 'delivery', deliveryFee: number): Promise<Order> => {
    const newOrder: Order = {
      id: Date.now().toString(),
      userId: user?.id,
      items: [...cart],
      customer: { ...customerInfo },
      delivery: { ...deliveryInfo, fee: deliveryFee },
      total: cartTotal + deliveryFee,
      status: 'pending',
      receive_status: 'pending',
      orderType,
      createdAt: new Date(),
    };

    try {
      const res = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOrder)
      });
      if (res.ok) {
        setOrders((prev) => [newOrder, ...prev]);
        clearCart();
      }
    } catch (e) {
      console.error('Failed to place order:', e);
    }

    return newOrder;
  }, [cart, customerInfo, deliveryInfo, cartTotal, clearCart, user]);

  // Update order status
  const updateOrderStatus = useCallback(async (id: string, status?: Order['status'], receive_status?: Order['receive_status']) => {
    try {
      const adminToken = localStorage.getItem('adminToken');
      // Role must match the action: receive_status = user (dashboard), status = admin (dashboard)
      const role =
        receive_status !== undefined && status === undefined
          ? 'user'
          : status !== undefined
            ? 'admin'
            : adminToken
              ? 'admin'
              : (user?.role || 'user');

      const payload: any = { role };
      if (status) payload.status = status;
      if (receive_status) payload.receive_status = receive_status;

      const res = await fetch(`${API_URL}/orders/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        const finalStatus = data.updatedStatus || status;
        const finalReceiveStatus = data.updatedReceiveStatus ?? receive_status;
        setOrders((prev) => prev.map(o => o.id === id ? { ...o, ...(finalStatus ? { status: finalStatus } : {}), ...(finalReceiveStatus ? { receive_status: finalReceiveStatus } : {}) } : o));
      } else {
        const err = await res.json().catch(() => ({}));
        console.error('Failed to update order status:', res.status, err);
      }
    } catch (e) {
      console.error('Failed to update order status:', e);
    }
  }, [user]);

  // Delete single order
  const deleteOrder = useCallback(async (id: string) => {
    try {
      const res = await fetch(`${API_URL}/orders/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setOrders((prev) => prev.filter(o => o.id !== id));
      }
    } catch (e) {
      console.error('Failed to delete order:', e);
    }
  }, []);

  // Delete all resolved orders (keeps pending)
  const deleteAllOrders = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/orders`, { method: 'DELETE' });
      if (res.ok) {
        // Only remove success/failed orders from local state; pending remain
        setOrders((prev) => prev.filter(o => o.status === 'pending'));
      }
    } catch (e) {
      console.error('Failed to delete all orders:', e);
    }
  }, []);

  return (
    <RestaurantContext.Provider
      value={{
        user,
        setUser,
        logout,
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartTotal,
        cartCount,
        menuItems,
        addMenuItem,
        updateMenuItem,
        deleteMenuItem,
        selectedCategory,
        setSelectedCategory,
        notices,
        fetchAllNotices,
        addNotice,
        updateNotice,
        removeNotice,
        deliverySettings,
        updateDeliverySettings,
        customerInfo,
        setCustomerInfo,
        deliveryInfo,
        checkDelivery,
        orders,
        placeOrder,
        fetchOrders,
        updateOrderStatus,
        deleteOrder,
        deleteAllOrders,
        isCartOpen,
        setIsCartOpen,
        showAnnouncement,
        setShowAnnouncement,
        currentView,
        setCurrentView,
        intendedView,
        setIntendedView,
      }}
    >
      {children}
    </RestaurantContext.Provider>
  );
}

export function useRestaurant() {
  const context = useContext(RestaurantContext);
  if (context === undefined) {
    throw new Error('useRestaurant must be used within a RestaurantProvider');
  }
  return context;
}
