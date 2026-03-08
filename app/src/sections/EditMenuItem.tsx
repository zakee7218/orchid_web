import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useRestaurant } from '@/store/RestaurantContext';
import type { MenuItem } from '@/types';
import { ArrowLeft, Save, Upload, Flower2 } from 'lucide-react';

const API_BASE = 'http://localhost:5000';
const CATEGORIES: MenuItem['category'][] = ['sri-lankan', 'seafood', 'vegetarian', 'desserts', 'beverages'];

interface EditForm {
    name: string;
    description: string;
    price: string;
    category: MenuItem['category'];
    popular: boolean;
    available: boolean;
    imageFile: File | null;
    imagePreview: string;
    currentImage: string;
}

export default function EditMenuItem() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { menuItems, updateMenuItem } = useRestaurant();

    const item = menuItems.find(m => m.id === id);
    const [form, setForm] = useState<EditForm>({
        name: '',
        description: '',
        price: '',
        category: 'sri-lankan',
        popular: false,
        available: true,
        imageFile: null,
        imagePreview: '',
        currentImage: '',
    });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Prefill when item loads
    useEffect(() => {
        if (item) {
            setForm({
                name: item.name,
                description: item.description,
                price: String(item.price),
                category: item.category,
                popular: !!item.popular,
                available: item.available !== false,
                imageFile: null,
                imagePreview: '',
                currentImage: item.image,
            });
        }
    }, [item]);

    // Auth guard
    useEffect(() => {
        const token = localStorage.getItem('adminToken');
        if (!token) navigate('/admin/login');
    }, [navigate]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setForm(f => ({ ...f, imageFile: file, imagePreview: URL.createObjectURL(file) }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError('');

        try {
            const formData = new FormData();
            formData.append('name', form.name);
            formData.append('description', form.description);
            formData.append('price', form.price);
            formData.append('category', form.category);
            formData.append('popular', String(form.popular));
            formData.append('available', String(form.available));
            if (form.imageFile) formData.append('image', form.imageFile);

            const res = await fetch(`${API_BASE}/api/menu/${id}`, {
                method: 'PUT',
                body: formData,
            });

            if (!res.ok) throw new Error('Update failed');
            const data = await res.json();

            // Update context state
            updateMenuItem(id!, {
                name: form.name,
                description: form.description,
                price: Number(form.price),
                category: form.category,
                popular: form.popular,
                available: form.available,
                ...(data.imageUrl ? { image: data.imageUrl } : {}),
            });

            setSuccess(true);
            setTimeout(() => navigate('/admin'), 1200);
        } catch (err: any) {
            setError(err.message || 'Failed to save changes');
        } finally {
            setSaving(false);
        }
    };

    if (!item && menuItems.length > 0) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center text-white">
                <div className="text-center">
                    <p className="text-2xl font-bold mb-4">Item not found</p>
                    <button onClick={() => navigate('/admin')} className="text-purple-400 hover:underline">
                        ← Back to Admin
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white">
            {/* Header */}
            <div className="border-b border-white/10 bg-[#0a0a0a]/95 backdrop-blur sticky top-0 z-10">
                <div className="container mx-auto px-4 h-16 flex items-center gap-4">
                    <button
                        onClick={() => navigate('/admin')}
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-2">
                        <Flower2 className="w-5 h-5 text-[#5b1a57]" />
                        <span className="font-display font-bold text-white">Orchid Admin</span>
                    </div>
                    <span className="text-white/30 mx-1">›</span>
                    <span className="text-white/70 text-sm">Edit Item</span>
                </div>
            </div>

            {/* Content */}
            <div className="container mx-auto px-4 py-10 max-w-2xl">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-white">Edit Menu Item</h1>
                    <p className="text-white/50 mt-1 text-sm">Make changes and save to update the database</p>
                </div>

                {success && (
                    <div className="mb-6 bg-green-500/10 border border-green-500/30 rounded-xl px-4 py-3 text-green-400 text-sm">
                        ✓ Saved successfully! Redirecting...
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Image */}
                    <div>
                        <label className="block text-sm font-medium text-white/70 mb-2">Dish Image</label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Current image */}
                            <div className="rounded-xl overflow-hidden bg-white/5 border border-white/10 aspect-video flex items-center justify-center">
                                <img
                                    src={form.imagePreview || form.currentImage}
                                    alt="Current"
                                    className="w-full h-full object-cover"
                                    onError={(e) => { (e.target as HTMLImageElement).src = ''; }}
                                />
                            </div>
                            {/* Upload new */}
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                className="border-2 border-dashed border-white/20 hover:border-[#5b1a57]/60 rounded-xl cursor-pointer transition-all flex flex-col items-center justify-center gap-2 p-6 group min-h-[120px]"
                            >
                                <Upload className="w-8 h-8 text-white/30 group-hover:text-[#5b1a57] transition-colors" />
                                <p className="text-white/50 text-sm text-center group-hover:text-white/70 transition-colors">
                                    {form.imageFile ? form.imageFile.name : 'Click to replace image'}
                                </p>
                                <p className="text-white/30 text-xs">PNG, JPG, WebP up to 10MB</p>
                                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                            </div>
                        </div>
                    </div>

                    {/* Name */}
                    <div>
                        <label className="block text-sm font-medium text-white/70 mb-2">Name *</label>
                        <input
                            required
                            value={form.name}
                            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#5b1a57] transition-colors"
                        />
                    </div>

                    {/* Price + Category */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-white/70 mb-2">Price (Rs) *</label>
                            <input
                                required
                                type="number"
                                min="1"
                                value={form.price}
                                onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#5b1a57] transition-colors"
                            />
                        </div>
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
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-medium text-white/70 mb-2">Description *</label>
                        <textarea
                            required
                            rows={4}
                            value={form.description}
                            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#5b1a57] transition-colors resize-none"
                        />
                    </div>

                    {/* Toggles */}
                    <div className="flex gap-8">
                        <label className="flex items-center gap-3 cursor-pointer">
                            <div
                                onClick={() => setForm(f => ({ ...f, popular: !f.popular }))}
                                className={`w-11 h-6 rounded-full transition-colors relative ${form.popular ? 'bg-[#5b1a57]' : 'bg-white/10'}`}
                            >
                                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${form.popular ? 'left-6' : 'left-1'}`} />
                            </div>
                            <span className="text-white/70 text-sm">Popular item</span>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer">
                            <div
                                onClick={() => setForm(f => ({ ...f, available: !f.available }))}
                                className={`w-11 h-6 rounded-full transition-colors relative ${form.available ? 'bg-green-600' : 'bg-white/10'}`}
                            >
                                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${form.available ? 'left-6' : 'left-1'}`} />
                            </div>
                            <span className="text-white/70 text-sm">Available</span>
                        </label>
                    </div>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm">
                            {error}
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-4 pt-2">
                        <button
                            type="button"
                            onClick={() => navigate('/admin')}
                            className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 font-medium transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving || success}
                            className="flex-1 py-3 rounded-xl bg-[#5b1a57] hover:bg-[#3d0f3a] text-white font-medium transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                            {saving ? (
                                <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Saving...</>
                            ) : (
                                <><Save className="w-4 h-4" />Save Changes</>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
