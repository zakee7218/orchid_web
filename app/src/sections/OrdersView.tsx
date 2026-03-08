import { useState } from 'react';
import { useRestaurant } from '@/store/RestaurantContext';
import { ArrowLeft, Package, CheckCircle2, ChevronDown, ChevronUp, Clock, Trash2 } from 'lucide-react';
import type { Order } from '@/types';

export default function OrdersView() {
    const { user, orders, setCurrentView, updateOrderStatus, deleteOrder } = useRestaurant();
    const [expandedOrders, setExpandedOrders] = useState<Record<string, boolean>>({});
    const [deleteMode, setDeleteMode] = useState(false);
    const [selectedOrderIds, setSelectedOrderIds] = useState<Set<string>>(new Set());
    const [deleting, setDeleting] = useState(false);

    // Filter orders by current user
    const userOrders = orders.filter(o => o.userId === user?.id);

    const toggleOrder = (id: string) => {
        setExpandedOrders(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const getStatusColor = (status: Order['status']) => {
        switch (status) {
            case 'pending': return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/50';
            case 'Parcel for Delivery': return 'bg-orange-500/20 text-orange-500 border-orange-500/50';
            case 'preparing': return 'bg-blue-500/20 text-blue-500 border-blue-500/50';
            case 'out-for-delivery': return 'bg-orange-400/20 text-orange-400 border-orange-400/50';
            case 'delivered': return 'bg-[#5b1a57]/20 text-[#5b1a57] border-[#5b1a57]/50';
            case 'success': return 'bg-green-500/20 text-green-500 border-green-500/50';
            case 'failed': return 'bg-red-500/20 text-red-500 border-red-500/50';
            default: return 'bg-white/10 text-white/50 border-white/20';
        }
    };

    const markAsReceived = async (orderId: string) => {
        await updateOrderStatus(orderId, undefined, 'received');
    };

    const toggleSelectOrder = (id: string) => {
        setSelectedOrderIds(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };
    // Orders eligible for deletion: 'success' status OR any pickup order
    const deletableOrders = userOrders.filter(o => o.status === 'success' || (o as any).orderType === 'pickup');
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

    if (!user) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center p-4">
                <h2 className="text-2xl text-white mb-4">Please log in to view orders</h2>
                <button
                    onClick={() => setCurrentView('login')}
                    className="bg-[#5b1a57] px-6 py-3 rounded-lg text-white"
                >
                    Go to Login
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0a0a0a] pt-32 pb-24 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-[#5b1a57]/20 rounded-full blur-[120px] pointer-events-none opacity-50" />
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-[#3d0f3a]/20 rounded-full blur-[100px] pointer-events-none opacity-50" />
            <div className="grain-overlay" />

            <div className="container mx-auto px-4 lg:px-8 relative z-10 max-w-4xl">
                <button
                    onClick={() => setCurrentView('menu')}
                    className="flex items-center gap-2 text-white/50 hover:text-white transition-colors group mb-8"
                >
                    <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                    Back to Menu
                </button>

                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="font-display text-4xl font-bold text-white mb-2">Your Orders</h1>
                        <p className="text-white/50">Track and manage your order history</p>
                    </div>
                    {deletableOrders.length > 0 && (
                        <div className="flex flex-wrap items-center gap-3">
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
                </div>

                {userOrders.length === 0 ? (
                    <div className="bg-[#171717]/80 backdrop-blur-xl rounded-2xl p-12 text-center border border-white/5 shadow-2xl">
                        <Package className="w-16 h-16 text-white/20 mx-auto mb-4" />
                        <h3 className="text-xl font-medium text-white mb-2">No orders yet</h3>
                        <p className="text-white/50 mb-6">Looks like you haven't placed any orders.</p>
                        <button
                            onClick={() => setCurrentView('menu')}
                            className="bg-white text-black px-6 py-3 rounded-xl font-medium hover:bg-gray-100 transition-colors"
                        >
                            Browse Menu
                        </button>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {userOrders.map((order) => (
                            <div
                                key={order.id}
                                className="bg-[#171717]/80 backdrop-blur-xl rounded-2xl border border-white/5 shadow-xl overflow-hidden"
                            >
                                {/* Order Summary Header */}
                                <div
                                    className="p-6 cursor-pointer hover:bg-white/5 transition-colors flex flex-wrap items-center justify-between gap-4"
                                    onClick={() => !deleteMode && toggleOrder(order.id)}
                                >
                                    {deleteMode && (
                                        <div className="flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                                            {(order.status === 'success' || (order as any).orderType === 'pickup') ? (
                                                <input
                                                    type="checkbox"
                                                    checked={selectedOrderIds.has(order.id)}
                                                    onChange={() => toggleSelectOrder(order.id)}
                                                    className="w-5 h-5 accent-[#5b1a57]"
                                                />
                                            ) : (
                                                <span className="inline-block w-5 h-5 text-white/20 text-center">—</span>
                                            )}
                                        </div>
                                    )}
                                    <div className="flex items-center gap-4 flex-1 min-w-0">
                                        <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                                            <Package className="w-6 h-6 text-white/70" />
                                        </div>
                                        <div>
                                            <p className="text-white font-medium mb-1">
                                                Order #{order.id.slice(-6)}
                                            </p>
                                            <p className="text-white/50 text-sm flex items-center gap-1">
                                                <Clock className="w-4 h-4" />
                                                {new Date(order.createdAt).toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <div className="text-right">
                                            <p className="text-white font-medium mb-1">Rs. {order.total.toLocaleString()}</p>
                                            {(order as any).orderType === 'pickup' ? (
                                                <span className="px-3 py-1 rounded-full text-xs border bg-blue-500/20 text-blue-400 border-blue-500/30">
                                                    🏪 Pickup
                                                </span>
                                            ) : (
                                                <span className={`px-3 py-1 rounded-full text-xs border ${getStatusColor(order.status)}`}>
                                                    {order.status === 'Parcel for Delivery' ? '🚚 Parcel for Delivery' : order.status.toUpperCase()}
                                                </span>
                                            )}
                                        </div>
                                        {expandedOrders[order.id] ? (
                                            <ChevronUp className="w-5 h-5 text-white/50" />
                                        ) : (
                                            <ChevronDown className="w-5 h-5 text-white/50" />
                                        )}
                                    </div>
                                </div>

                                {/* Expanded Order Details */}
                                {expandedOrders[order.id] && (
                                    <div className="border-t border-white/5 p-6 bg-black/20">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            {/* Items */}
                                            <div>
                                                <h4 className="text-sm font-medium text-white/50 mb-4">ORDER ITEMS</h4>
                                                <div className="space-y-3">
                                                    {order.items.map((item, idx) => (
                                                        <div key={idx} className="flex justify-between items-center text-sm">
                                                            <div className="flex items-center gap-3">
                                                                <span className="bg-white/10 text-white w-6 h-6 rounded flex items-center justify-center text-xs">
                                                                    {item.quantity}x
                                                                </span>
                                                                <span className="text-white">{item.name}</span>
                                                            </div>
                                                            <span className="text-white/70">Rs. {(item.price * item.quantity).toLocaleString()}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                                <div className="mt-4 pt-4 border-t border-white/10 flex justify-between items-center">
                                                    <span className="text-white/50 text-sm">Delivery Fee</span>
                                                    <span className="text-white/70 text-sm">Rs. {order.delivery.fee.toLocaleString()}</span>
                                                </div>
                                                <div className="mt-2 flex justify-between items-center font-medium">
                                                    <span className="text-white">Total</span>
                                                    <span className="text-white">Rs. {order.total.toLocaleString()}</span>
                                                </div>
                                            </div>

                                            {/* Status / Actions */}
                                            <div className="space-y-6">
                                                {order.orderType === 'pickup' ? (
                                                    <div className="flex flex-col gap-3">
                                                        <h4 className="text-sm font-medium text-white/50 mb-1">ORDER TYPE</h4>
                                                        <div className="flex items-center gap-2">
                                                            <span className="px-3 py-1.5 rounded-lg text-sm font-medium bg-blue-500/20 text-blue-400 border border-blue-500/30">
                                                                🏪 Pickup — collect at the restaurant
                                                            </span>
                                                        </div>
                                                        <p className="text-white/50 text-xs">No delivery tracking applies for pickup orders.</p>
                                                    </div>
                                                ) : (
                                                    <>
                                                        <div>
                                                            <h4 className="text-sm font-medium text-white/50 mb-4">DELIVERY DETAILS</h4>
                                                            <p className="text-sm text-white/80">{order.customer.fullName}</p>
                                                            <p className="text-sm text-white/80">{order.customer.address}</p>
                                                            <p className="text-sm text-white/80">{order.customer.phone}</p>
                                                        </div>

                                                        <div>
                                                            <h4 className="text-sm font-medium text-white/50 mb-4">TRACKING</h4>
                                                            <div className="space-y-3">

                                                                <div className="flex items-center justify-between text-sm">
                                                                    <span className="text-white/70">Receive Status:</span>
                                                                    <div className="flex items-center gap-2">
                                                                        <span className={`px-2 py-0.5 rounded text-xs border ${order.receive_status === 'received'
                                                                            ? 'bg-green-500/20 text-green-500 border-green-500/50'
                                                                            : 'bg-yellow-500/20 text-yellow-500 border-yellow-500/50'
                                                                            }`}>
                                                                            {(order.receive_status || 'pending').toUpperCase()}
                                                                        </span>
                                                                        {order.receive_status !== 'received' && (
                                                                            <button
                                                                                onClick={(e) => {
                                                                                    e.stopPropagation();
                                                                                    markAsReceived(order.id);
                                                                                }}
                                                                                className="p-2 rounded-lg bg-green-500/20 hover:bg-green-500/30 text-green-400 border border-green-500/50 transition-colors"
                                                                                title="Mark as Received"
                                                                            >
                                                                                <CheckCircle2 className="w-4 h-4" />
                                                                            </button>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
