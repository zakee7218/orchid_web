import { useState, useRef, useEffect } from 'react';
import { useRestaurant } from '@/store/RestaurantContext';
import type { MenuItem } from '@/types';
import { Plus, Edit2, Trash2, Package, Upload, X, ImageIcon, LogOut, CheckCircle2, ChevronDown, ChevronUp, Bell, Truck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const API_BASE = 'http://localhost:5000';

const CATEGORIES: MenuItem['category'][] = ['sri-lankan', 'seafood', 'vegetarian', 'desserts', 'beverages'];

interface NewItemForm {
    name: string;
    description: string;
    price: string;
    category: MenuItem['category'];
    popular: boolean;
    available: boolean;
    imageFile: File | null;
    imagePreview: string;
}

const emptyForm: NewItemForm = {
    name: '',
    description: '',
    price: '',
    category: 'sri-lankan',
    popular: false,
    available: true,
    imageFile: null,
    imagePreview: '',
};

export default function Admin() {
    const { menuItems, orders, deleteMenuItem, addMenuItem, updateOrderStatus, deleteOrder, deleteAllOrders, fetchOrders, notices, fetchAllNotices, addNotice, updateNotice, removeNotice, deliverySettings, updateDeliverySettings } = useRestaurant();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'menu' | 'orders' | 'notices' | 'delivery'>('menu');
    const [showAddForm, setShowAddForm] = useState(false);
    const [form, setForm] = useState<NewItemForm>(emptyForm);
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
    const [deleteMode, setDeleteMode] = useState(false);
    const [selectedOrderIds, setSelectedOrderIds] = useState<Set<string>>(new Set());
    const [deleting, setDeleting] = useState(false);

    // Auth guard
    useEffect(() => {
        const token = localStorage.getItem('adminToken');
        if (!token) navigate('/admin/login', { replace: true });
        fetchAllNotices(); // Fetch all notices including inactive ones for admin
    }, [navigate, fetchAllNotices]);

    // Poll orders when on Orders tab so Receive Status stays in sync when user marks received
    useEffect(() => {
        if (activeTab !== 'orders') return;
        const interval = setInterval(() => fetchOrders(), 2000);
        return () => clearInterval(interval);
    }, [activeTab, fetchOrders]);

    const handleLogout = () => {
        if (window.confirm('Are you sure you want to log out?')) {
            localStorage.removeItem('adminToken');
            navigate('/admin/login');
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setForm(f => ({
            ...f,
            imageFile: file,
            imagePreview: URL.createObjectURL(file),
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setSaveError('');

        try {
            let imageUrl = '/images/dish-biryani.png'; // fallback

            // 1. Upload image first if provided
            if (form.imageFile) {
                const formData = new FormData();
                formData.append('image', form.imageFile);
                const uploadRes = await fetch(`${API_BASE}/api/upload`, {
                    method: 'POST',
                    body: formData,
                });
                if (!uploadRes.ok) throw new Error('Image upload failed');
                const uploadData = await uploadRes.json();
                imageUrl = uploadData.url;
            }

            // 2. Add menu item (calls API internally)
            await addMenuItem({
                name: form.name,
                description: form.description,
                price: Number(form.price),
                category: form.category,
                image: imageUrl,
                popular: form.popular,
                available: form.available,
            });

            setForm(emptyForm);
            setShowAddForm(false);
        } catch (err: any) {
            setSaveError(err.message || 'Failed to add item');
        } finally {
            setSaving(false);
        }
    };

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'success':
                return 'bg-green-500/20 text-green-400 border-green-500/20';
            case 'Parcel for Delivery':
                return 'bg-orange-500/20 text-orange-400 border-orange-500/20';
            case 'failed':
                return 'bg-red-500/20 text-red-400 border-red-500/20';
            default:
                return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/20';
        }
    };

    const toggleOrderExpand = (id: string) => {
        setExpandedOrder(prev => prev === id ? null : id);
    };

    // Deletable: success-status orders OR any pickup order (regardless of status)
    const deletableOrders = orders.filter(o => o.status === 'success' || (o as any).orderType === 'pickup');
    const toggleSelectOrder = (id: string) => {
        setSelectedOrderIds(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };
    const toggleSelectAllSuccess = () => {
        if (selectedOrderIds.size >= deletableOrders.length) {
            setSelectedOrderIds(new Set());
        } else {
            setSelectedOrderIds(new Set(deletableOrders.map(o => o.id)));
        }
    };
    const deleteSelectedOrders = async () => {
        if (selectedOrderIds.size === 0) return;
        setDeleting(true);
        try {
            for (const id of selectedOrderIds) {
                await deleteOrder(id);
            }
            setSelectedOrderIds(new Set());
            setDeleteMode(false);
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white pt-24 pb-12 px-4 container mx-auto fade-in">
            <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
                <div>
                    <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
                        Admin Dashboard
                    </h1>
                    <p className="text-white/60 mt-2">Manage your restaurant menu and orders</p>
                </div>
                <div className="flex items-center gap-3">
                    <Link
                        to="/"
                        className="bg-white/10 hover:bg-white/20 text-white px-5 py-2.5 rounded-xl font-medium transition-all duration-300 backdrop-blur-sm"
                    >
                        Return to Store
                    </Link>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 px-4 py-2.5 rounded-xl font-medium transition-all duration-300"
                    >
                        <LogOut className="w-4 h-4" />
                        Logout
                    </button>
                </div>
            </div>

            <div className="flex gap-4 mb-8">
                <button
                    onClick={() => setActiveTab('menu')}
                    className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${activeTab === 'menu'
                        ? 'bg-[#5b1a57] text-white shadow-lg shadow-[#5b1a57]/30'
                        : 'bg-white/5 text-white/70 hover:bg-white/10'
                        }`}
                >
                    <Plus className="w-5 h-5" />
                    Menu Items
                </button>
                <button
                    onClick={() => setActiveTab('orders')}
                    className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${activeTab === 'orders'
                        ? 'bg-[#5b1a57] text-white shadow-lg shadow-[#5b1a57]/30'
                        : 'bg-white/5 text-white/70 hover:bg-white/10'
                        }`}
                >
                    <Package className="w-5 h-5" />
                    Orders
                    {orders.length > 0 && (
                        <span className="bg-pink-500 text-white text-xs px-2 py-0.5 rounded-full ml-2">
                            {orders.length}
                        </span>
                    )}
                </button>
                <button
                    onClick={() => setActiveTab('notices')}
                    className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${activeTab === 'notices'
                        ? 'bg-[#5b1a57] text-white shadow-lg shadow-[#5b1a57]/30'
                        : 'bg-white/5 text-white/70 hover:bg-white/10'
                        }`}
                >
                    <Bell className="w-5 h-5" />
                    Notices
                </button>
                <button
                    onClick={() => setActiveTab('delivery')}
                    className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${activeTab === 'delivery'
                        ? 'bg-[#5b1a57] text-white shadow-lg shadow-[#5b1a57]/30'
                        : 'bg-white/5 text-white/70 hover:bg-white/10'
                        }`}
                >
                    <Truck className="w-5 h-5" />
                    Delivery Fees
                </button>
            </div>

            {activeTab === 'menu' && (
                <>
                    {/* Menu Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 animate-fade-in-up">
                        {menuItems.map((item) => (
                            <div
                                key={item.id}
                                className="bg-white/5 border border-white/10 rounded-2xl p-4 flex gap-4 group hover:border-[#5b1a57]/50 transition-all duration-300"
                            >
                                <div className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0 bg-white/5">
                                    <img
                                        src={item.image.startsWith('http') ? item.image : `http://localhost:5000${item.image}`}
                                        alt={item.name}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                        onError={(e) => { (e.target as HTMLImageElement).src = '/images/dish-biryani.png'; }}
                                    />
                                </div>
                                <div className="flex-grow flex flex-col justify-between">
                                    <div>
                                        <h3 className="font-semibold text-lg line-clamp-1">{item.name}</h3>
                                        <p className="text-[#a5a5a5] text-sm line-clamp-2 mt-1">
                                            {item.description}
                                        </p>
                                    </div>
                                    <div className="flex items-center justify-between mt-2">
                                        <span className="font-bold text-purple-400">Rs {item.price}</span>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => navigate(`/admin/edit/${item.id}`)}
                                                className="p-1.5 bg-white/5 hover:bg-purple-500/20 text-purple-400 rounded-lg transition-colors"
                                            >
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => deleteMenuItem(item.id)}
                                                className="p-1.5 bg-white/5 hover:bg-red-500/20 text-red-500 rounded-lg transition-colors"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* Add New Button */}
                        <button
                            onClick={() => setShowAddForm(true)}
                            className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col items-center justify-center gap-4 hover:border-[#5b1a57]/50 hover:bg-white/10 transition-all duration-300 min-h-[160px] group"
                        >
                            <div className="w-12 h-12 rounded-full bg-[#5b1a57]/20 text-[#5b1a57] flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                <Plus className="w-6 h-6" />
                            </div>
                            <span className="font-medium text-white/80 group-hover:text-white">Add New Item</span>
                        </button>
                    </div>

                    {/* Add New Item Form - BELOW the grid */}
                    {showAddForm && activeTab === 'menu' && (
                        <div className="mt-8 bg-white/5 border border-[#5b1a57]/40 rounded-2xl p-6 animate-fade-in-up">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold text-white">Add New Menu Item</h2>
                                <button onClick={() => { setShowAddForm(false); setForm(emptyForm); setSaveError(''); }} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Image Upload */}
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-white/70 mb-2">Dish Image</label>
                                    <div
                                        onClick={() => fileInputRef.current?.click()}
                                        className="relative border-2 border-dashed border-white/20 hover:border-[#5b1a57]/60 rounded-xl p-6 cursor-pointer transition-all duration-300 flex flex-col items-center justify-center gap-3 min-h-[160px] group overflow-hidden"
                                    >
                                        {form.imagePreview ? (
                                            <>
                                                <img src={form.imagePreview} alt="Preview" className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:opacity-50 transition-opacity" />
                                                <div className="relative z-10 flex flex-col items-center gap-2">
                                                    <ImageIcon className="w-8 h-8 text-white" />
                                                    <span className="text-white font-medium text-sm">{form.imageFile?.name}</span>
                                                    <span className="text-white/60 text-xs">Click to change image</span>
                                                </div>
                                            </>
                                        ) : (
                                            <>
                                                <Upload className="w-10 h-10 text-white/30 group-hover:text-[#5b1a57] transition-colors" />
                                                <div className="text-center">
                                                    <p className="text-white/70 font-medium">Click to upload dish image</p>
                                                    <p className="text-white/40 text-sm mt-1">PNG, JPG, WebP up to 10MB</p>
                                                </div>
                                            </>
                                        )}
                                        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                                    </div>
                                </div>

                                {/* Name */}
                                <div>
                                    <label className="block text-sm font-medium text-white/70 mb-2">Name *</label>
                                    <input
                                        required
                                        value={form.name}
                                        onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-[#5b1a57] transition-colors"
                                        placeholder="e.g. Spicy Chicken Curry"
                                    />
                                </div>

                                {/* Price */}
                                <div>
                                    <label className="block text-sm font-medium text-white/70 mb-2">Price (Rs) *</label>
                                    <input
                                        required
                                        type="number"
                                        min="1"
                                        value={form.price}
                                        onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-[#5b1a57] transition-colors"
                                        placeholder="e.g. 950"
                                    />
                                </div>

                                {/* Category */}
                                <div>
                                    <label className="block text-sm font-medium text-white/70 mb-2">Category *</label>
                                    <select
                                        value={form.category}
                                        onChange={e => setForm(f => ({ ...f, category: e.target.value as MenuItem['category'] }))}
                                        className="w-full bg-[#1a1a1a] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#5b1a57] transition-colors"
                                    >
                                        {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                                    </select>
                                </div>

                                {/* Checkboxes */}
                                <div className="flex items-center gap-6 pt-2">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input type="checkbox" checked={form.popular} onChange={e => setForm(f => ({ ...f, popular: e.target.checked }))} className="w-4 h-4 accent-[#5b1a57]" />
                                        <span className="text-white/70 text-sm">Popular item</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input type="checkbox" checked={form.available} onChange={e => setForm(f => ({ ...f, available: e.target.checked }))} className="w-4 h-4 accent-[#5b1a57]" />
                                        <span className="text-white/70 text-sm">Available</span>
                                    </label>
                                </div>

                                {/* Description */}
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-white/70 mb-2">Description *</label>
                                    <textarea
                                        required
                                        rows={3}
                                        value={form.description}
                                        onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-[#5b1a57] transition-colors resize-none"
                                        placeholder="Describe the dish..."
                                    />
                                </div>

                                {saveError && (
                                    <div className="md:col-span-2 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm">
                                        {saveError}
                                    </div>
                                )}

                                <div className="md:col-span-2 flex gap-4 justify-end">
                                    <button type="button" onClick={() => { setShowAddForm(false); setForm(emptyForm); }} className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 font-medium transition-colors">
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="px-6 py-3 rounded-xl bg-[#5b1a57] hover:bg-[#3d0f3a] text-white font-medium transition-all duration-300 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {saving ? (
                                            <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Saving...</>
                                        ) : (
                                            <><Plus className="w-4 h-4" />Add Item</>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </>
            )}

            {activeTab === 'orders' && (
                <div className="animate-fade-in-up">
                    {/* Delete orders — select mode with checkboxes + select all */}
                    {deletableOrders.length > 0 && (
                        <div className="flex flex-wrap items-center justify-end gap-4 mb-4">
                            {!deleteMode ? (
                                <button
                                    onClick={() => setDeleteMode(true)}
                                    className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 px-4 py-2.5 rounded-xl font-medium transition-all duration-300 border border-red-500/20"
                                >
                                    <Trash2 className="w-4 h-4" />
                                    Delete orders
                                </button>
                            ) : (
                                <>
                                    <button
                                        onClick={toggleSelectAllSuccess}
                                        className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2.5 rounded-xl font-medium transition-all duration-300 border border-white/20"
                                    >
                                        {selectedOrderIds.size >= deletableOrders.length ? 'Deselect all' : 'Select all'}
                                    </button>
                                    <button
                                        onClick={deleteSelectedOrders}
                                        disabled={selectedOrderIds.size === 0 || deleting}
                                        className="flex items-center gap-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 px-4 py-2.5 rounded-xl font-medium transition-all duration-300 border border-red-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                        {deleting ? 'Deleting...' : `Delete selected (${selectedOrderIds.size})`}
                                    </button>
                                    <button
                                        onClick={() => { setDeleteMode(false); setSelectedOrderIds(new Set()); }}
                                        className="flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white/70 px-4 py-2.5 rounded-xl font-medium transition-all duration-300"
                                    >
                                        Cancel
                                    </button>
                                </>
                            )}
                        </div>
                    )}

                    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                        {orders.length === 0 ? (
                            <div className="p-12 text-center text-white/50 backdrop-blur-sm">
                                <Package className="w-16 h-16 mx-auto mb-4 opacity-20" />
                                <p className="text-xl">No orders received yet.</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-white/5 border-b border-white/10">
                                            {deleteMode && (
                                                <th className="p-4 font-semibold text-white/80 w-12 text-center">
                                                    <input
                                                        type="checkbox"
                                                        checked={deletableOrders.length > 0 && selectedOrderIds.size >= deletableOrders.length}
                                                        onChange={toggleSelectAllSuccess}
                                                        onClick={(e) => e.stopPropagation()}
                                                        className="w-4 h-4 accent-[#5b1a57]"
                                                    />
                                                </th>
                                            )}
                                            <th className="p-4 font-semibold text-white/80 w-12">#</th>
                                            <th className="p-4 font-semibold text-white/80">Order ID</th>
                                            <th className="p-4 font-semibold text-white/80">Customer</th>
                                            <th className="p-4 font-semibold text-white/80">Type</th>
                                            <th className="p-4 font-semibold text-white/80">Total</th>
                                            <th className="p-4 font-semibold text-white/80">Time</th>
                                            <th className="p-4 font-semibold text-white/80">Delivery Status</th>
                                            <th className="p-4 font-semibold text-white/80">Receive Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {orders.map((order, index) => {
                                            const customer = (order.customer || {}) as Record<string, any>;
                                            const customerName = customer.fullName || customer.name || 'Unknown';
                                            const isExpanded = expandedOrder === order.id;
                                            const isResolved = order.status === 'success' || order.status === 'failed';
                                            return (
                                                <>
                                                    <tr
                                                        key={order.id}
                                                        className={`border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer ${isExpanded ? 'bg-white/5' : ''}`}
                                                        onClick={() => toggleOrderExpand(order.id)}
                                                    >
                                                        {deleteMode && (
                                                            <td className="p-4 text-center" onClick={(e) => e.stopPropagation()}>
                                                                {(order.status === 'success' || (order as any).orderType === 'pickup') ? (
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={selectedOrderIds.has(order.id)}
                                                                        onChange={() => toggleSelectOrder(order.id)}
                                                                        className="w-4 h-4 accent-[#5b1a57]"
                                                                    />
                                                                ) : (
                                                                    <span className="text-white/20">—</span>
                                                                )}
                                                            </td>
                                                        )}
                                                        <td className="p-4 text-white/40 text-sm">{index + 1}</td>
                                                        <td className="p-4 font-mono text-sm text-purple-400">
                                                            <div className="flex items-center gap-2">
                                                                #{order.id.slice(-6).toUpperCase()}
                                                                {isExpanded ? <ChevronUp className="w-4 h-4 text-white/40" /> : <ChevronDown className="w-4 h-4 text-white/40" />}
                                                            </div>
                                                        </td>
                                                        <td className="p-4">
                                                            <p className="font-medium text-white">{customerName}</p>
                                                        </td>
                                                        <td className="p-4">
                                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${(order as any).orderType === 'pickup'
                                                                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/20'
                                                                : 'bg-amber-500/20 text-amber-400 border border-amber-500/20'
                                                                }`}>
                                                                {(order as any).orderType === 'pickup' ? '🏪 Pickup' : '🚚 Delivery'}
                                                            </span>
                                                        </td>
                                                        <td className="p-4 font-bold text-purple-400">Rs {Number(order.total).toLocaleString()}</td>
                                                        <td className="p-4">
                                                            <span className="text-white/80 text-sm">
                                                                {order.createdAt ? new Date(order.createdAt).toLocaleString() : '—'}
                                                            </span>
                                                        </td>
                                                        <td className="p-4" onClick={(e) => e.stopPropagation()}>
                                                            {(order as any).orderType === 'pickup' ? (
                                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border bg-white/5 text-white/30 border-white/10">
                                                                    N/A (Pickup)
                                                                </span>
                                                            ) : (
                                                                <div className="inline-flex items-center gap-2">
                                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusStyle(order.status)}`}>
                                                                        {order.status === 'Parcel for Delivery' ? '🚚 Parcel for Delivery' : order.status === 'success' ? '✅ Success' : order.status === 'failed' ? '❌ Failed' : '⏳ Pending'}
                                                                    </span>
                                                                    {order.status === 'pending' && (
                                                                        <button
                                                                            onClick={() => updateOrderStatus(order.id, 'Parcel for Delivery')}
                                                                            className="p-2 rounded-lg bg-green-500/20 hover:bg-green-500/30 text-green-400 border border-green-500/30 transition-colors"
                                                                            title="Set Parcel for Delivery"
                                                                        >
                                                                            <CheckCircle2 className="w-5 h-5" />
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </td>
                                                        <td className="p-4">
                                                            {(order as any).orderType === 'pickup' ? (
                                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border bg-white/5 text-white/30 border-white/10">
                                                                    N/A (Pickup)
                                                                </span>
                                                            ) : (
                                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${order.receive_status === 'received' ? 'bg-green-500/20 text-green-400 border-green-500/20' : 'bg-yellow-500/20 text-yellow-400 border-yellow-500/20'}`}>
                                                                    {order.receive_status === 'received' ? 'Received' : 'Pending'}
                                                                </span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                    {/* Expanded order details */}
                                                    {isExpanded && (
                                                        <tr key={`${order.id}-details`} className="bg-[#111]/80">
                                                            <td colSpan={deleteMode ? 9 : 8} className="p-0">
                                                                <div className="px-6 py-5 border-b border-white/10 animate-fade-in-up">
                                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                                        {/* Customer Details */}
                                                                        <div>
                                                                            <h4 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-3">Customer Details</h4>
                                                                            <div className="space-y-2 text-sm">
                                                                                <div className="flex gap-2">
                                                                                    <span className="text-white/40 w-20 shrink-0">Name:</span>
                                                                                    <span className="text-white font-medium">{customerName}</span>
                                                                                </div>
                                                                                <div className="flex gap-2">
                                                                                    <span className="text-white/40 w-20 shrink-0">Phone:</span>
                                                                                    <span className="text-white">{customer.phone || 'N/A'}</span>
                                                                                </div>
                                                                                {(order as any).orderType === 'delivery' && customer.address && (
                                                                                    <div className="flex gap-2">
                                                                                        <span className="text-white/40 w-20 shrink-0">Address:</span>
                                                                                        <span className="text-white">{customer.address}</span>
                                                                                    </div>
                                                                                )}
                                                                                {customer.instructions && (
                                                                                    <div className="flex gap-2">
                                                                                        <span className="text-white/40 w-20 shrink-0">Notes:</span>
                                                                                        <span className="text-white/70 italic">{customer.instructions}</span>
                                                                                    </div>
                                                                                )}
                                                                            </div>
                                                                        </div>

                                                                        {/* Items List */}
                                                                        <div>
                                                                            <h4 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-3">Ordered Items</h4>
                                                                            <div className="space-y-2">
                                                                                {(order.items || []).map((item, i) => (
                                                                                    <div key={i} className="flex items-center justify-between bg-white/5 rounded-lg px-3 py-2">
                                                                                        <div className="flex items-center gap-3">
                                                                                            <span className="text-white/40 text-xs w-5 text-center">{i + 1}.</span>
                                                                                            <span className="text-white text-sm font-medium">{item.name}</span>
                                                                                            <span className="text-white/40 text-xs">×{item.quantity}</span>
                                                                                        </div>
                                                                                        <span className="text-purple-400 text-sm font-medium">Rs {(item.price * item.quantity).toLocaleString()}</span>
                                                                                    </div>
                                                                                ))}
                                                                                <div className="flex justify-between pt-2 border-t border-white/10 mt-2">
                                                                                    <span className="text-white/60 text-sm font-medium">Total</span>
                                                                                    <span className="text-purple-400 font-bold">Rs {Number(order.total).toLocaleString()}</span>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    )}
                                                </>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {activeTab === 'notices' && (
                <div className="animate-fade-in-up">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold">Manage Notices</h2>
                        <button
                            onClick={() => {
                                setShowAddForm(true);
                                setForm({ ...form, id: undefined, message: '', type: 'info', active: true } as any);
                            }}
                            className="bg-[#5b1a57] hover:bg-[#3d0f3a] text-white px-5 py-2.5 rounded-xl font-medium transition-all duration-300 flex items-center gap-2"
                        >
                            <Plus className="w-5 h-5" />
                            Add Notice
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {notices.map((notice) => (
                            <div key={notice.id} className={`bg-white/5 border rounded-2xl p-6 transition-all duration-300 ${notice.active ? 'border-green-500/50' : 'border-white/10'}`}>
                                <div className="flex justify-between items-start mb-4">
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${notice.type === 'offer' ? 'bg-pink-500/20 text-pink-400' :
                                        notice.type === 'alert' ? 'bg-red-500/20 text-red-400' :
                                            'bg-blue-500/20 text-blue-400'
                                        }`}>
                                        {notice.type.toUpperCase()}
                                    </span>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => {
                                                setShowAddForm(true);
                                                setForm({ ...form, id: notice.id, message: notice.message, type: notice.type, active: notice.active } as any);
                                            }}
                                            className="p-1.5 bg-white/5 hover:bg-purple-500/20 text-purple-400 rounded-lg transition-colors"
                                        >
                                            <Edit2 className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={async () => {
                                                if (window.confirm('Delete this notice?')) {
                                                    await removeNotice(notice.id);
                                                }
                                            }}
                                            className="p-1.5 bg-white/5 hover:bg-red-500/20 text-red-500 rounded-lg transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                                <p className="text-white/80 mb-4">{notice.message}</p>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => updateNotice(notice.id, { active: !notice.active })}
                                        className={`flex-grow py-2 rounded-lg text-sm font-medium transition-colors ${notice.active ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30' : 'bg-white/5 text-white/50 hover:bg-white/10'}`}
                                    >
                                        {notice.active ? 'Active' : 'Inactive'}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {showAddForm && activeTab === 'notices' && (
                        <div className="mt-8 bg-white/5 border border-[#5b1a57]/40 rounded-2xl p-6 animate-fade-in-up">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold text-white">{(form as any).id ? 'Edit Notice' : 'Add New Notice'}</h2>
                                <button onClick={() => { setShowAddForm(false); setForm(emptyForm); }} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <form onSubmit={async (e) => {
                                e.preventDefault();
                                setSaving(true);
                                try {
                                    if ((form as any).id) {
                                        await updateNotice((form as any).id, { message: (form as any).message, type: (form as any).type, active: (form as any).active });
                                    } else {
                                        await addNotice({ message: (form as any).message, type: (form as any).type, active: (form as any).active });
                                    }
                                    setShowAddForm(false);
                                    setForm(emptyForm);
                                } catch (err) {
                                    console.error(err);
                                } finally {
                                    setSaving(false);
                                }
                            }} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-white/70 mb-2">Message *</label>
                                    <textarea
                                        required
                                        rows={3}
                                        value={(form as any).message || ''}
                                        onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-[#5b1a57] transition-colors resize-none"
                                        placeholder="Notice message..."
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-white/70 mb-2">Type *</label>
                                    <select
                                        value={(form as any).type || 'info'}
                                        onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                                        className="w-full bg-[#1a1a1a] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#5b1a57] transition-colors"
                                    >
                                        <option value="info">Info</option>
                                        <option value="offer">Offer</option>
                                        <option value="alert">Alert</option>
                                    </select>
                                </div>
                                <div className="flex items-center pt-8">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input type="checkbox" checked={(form as any).active ?? true} onChange={e => setForm(f => ({ ...f, active: e.target.checked }))} className="w-4 h-4 accent-[#5b1a57]" />
                                        <span className="text-white/70 text-sm">Active</span>
                                    </label>
                                </div>
                                <div className="md:col-span-2 flex gap-4 justify-end">
                                    <button type="button" onClick={() => { setShowAddForm(false); setForm(emptyForm); }} className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 font-medium transition-colors">
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="px-6 py-3 rounded-xl bg-[#5b1a57] hover:bg-[#3d0f3a] text-white font-medium transition-all duration-300 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {saving ? 'Saving...' : 'Save Notice'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'delivery' && (
                <div className="animate-fade-in-up max-w-2xl mx-auto">
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
                        <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                            <Truck className="w-6 h-6 text-[#5b1a57]" />
                            Delivery Charge Settings
                        </h2>

                        <form onSubmit={async (e) => {
                            e.preventDefault();
                            setSaving(true);
                            try {
                                await updateDeliverySettings({
                                    charge_type: (form as any).charge_type || deliverySettings.charge_type,
                                    fixed_amount: Number((form as any).fixed_amount ?? deliverySettings.fixed_amount),
                                    percentage: Number((form as any).percentage ?? deliverySettings.percentage)
                                });
                                // show success msg (simple alert for now)
                                alert('Delivery settings saved successfully!');
                            } catch (error) {
                                console.error(error);
                            } finally {
                                setSaving(false);
                            }
                        }} className="space-y-6">

                            <div>
                                <label className="block text-sm font-medium text-white/70 mb-4">Charge Method</label>
                                <div className="grid grid-cols-2 gap-4">
                                    <label className={`cursor-pointer border rounded-xl p-4 flex flex-col gap-2 transition-all ${(form as any).charge_type === 'fixed' || (!(form as any).charge_type && deliverySettings.charge_type === 'fixed') ? 'border-[#5b1a57] bg-[#5b1a57]/10' : 'border-white/10 bg-white/5 hover:bg-white/10'}`}>
                                        <div className="flex items-center justify-between">
                                            <span className="font-semibold">Fixed Charge</span>
                                            <input
                                                type="radio"
                                                name="charge_type"
                                                value="fixed"
                                                checked={((form as any).charge_type || deliverySettings.charge_type) === 'fixed'}
                                                onChange={() => setForm(f => ({ ...f, charge_type: 'fixed' } as any))}
                                                className="accent-[#5b1a57] w-4 h-4"
                                            />
                                        </div>
                                        <p className="text-sm text-white/50">Charge a flat fee for all deliveries</p>
                                    </label>

                                    <label className={`cursor-pointer border rounded-xl p-4 flex flex-col gap-2 transition-all ${(form as any).charge_type === 'percentage' || (!(form as any).charge_type && deliverySettings.charge_type === 'percentage') ? 'border-[#5b1a57] bg-[#5b1a57]/10' : 'border-white/10 bg-white/5 hover:bg-white/10'}`}>
                                        <div className="flex items-center justify-between">
                                            <span className="font-semibold">Percentage</span>
                                            <input
                                                type="radio"
                                                name="charge_type"
                                                value="percentage"
                                                checked={((form as any).charge_type || deliverySettings.charge_type) === 'percentage'}
                                                onChange={() => setForm(f => ({ ...f, charge_type: 'percentage' } as any))}
                                                className="accent-[#5b1a57] w-4 h-4"
                                            />
                                        </div>
                                        <p className="text-sm text-white/50">Charge based on order total</p>
                                    </label>
                                </div>
                            </div>

                            {((form as any).charge_type || deliverySettings.charge_type) === 'fixed' ? (
                                <div className="animate-fade-in-up">
                                    <label className="block text-sm font-medium text-white/70 mb-2">Fixed Amount (Rs) *</label>
                                    <input
                                        required
                                        type="number"
                                        min="0"
                                        value={(form as any).fixed_amount ?? deliverySettings.fixed_amount}
                                        onChange={e => setForm(f => ({ ...f, fixed_amount: e.target.value } as any))}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#5b1a57] transition-colors"
                                    />
                                </div>
                            ) : (
                                <div className="animate-fade-in-up">
                                    <label className="block text-sm font-medium text-white/70 mb-2">Percentage (%) *</label>
                                    <input
                                        required
                                        type="number"
                                        min="0"
                                        max="100"
                                        step="0.01"
                                        value={(form as any).percentage ?? deliverySettings.percentage}
                                        onChange={e => setForm(f => ({ ...f, percentage: e.target.value } as any))}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#5b1a57] transition-colors"
                                    />
                                </div>
                            )}

                            <div className="flex justify-end pt-4 border-t border-white/10">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-8 py-3 rounded-xl bg-[#5b1a57] hover:bg-[#3d0f3a] text-white font-medium transition-all duration-300 flex items-center gap-2 disabled:opacity-50"
                                >
                                    {saving ? 'Saving...' : 'Save Settings'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
