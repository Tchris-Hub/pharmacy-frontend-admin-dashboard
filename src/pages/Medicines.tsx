import { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, Filter, Loader2 } from 'lucide-react';
import Table from '../components/common/Table';
import Modal from '../components/common/Modal';
import api from '../services/api';

const Medicines = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [medicines, setMedicines] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        category: '',
        stock_quantity: '',
        price: '',
        description: '',
        requires_prescription: false
    });

    useEffect(() => {
        fetchMedicines();
    }, []);

    const fetchMedicines = async () => {
        try {
            setIsLoading(true);
            const response = await api.get('/admin/medicines');
            const medicinesData = response.data.data || response.data.medicines || response.data || [];
            setMedicines(Array.isArray(medicinesData) ? medicinesData : []);
        } catch (error) {
            console.error('Failed to fetch medicines:', error);
            setMedicines([]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const payload = {
                name: formData.name,
                category: formData.category,
                stock_quantity: Number(formData.stock_quantity),
                price: Number(formData.price),
                description: formData.description,
                requires_prescription: formData.requires_prescription
            };

            if (editingId) {
                await api.put(`/admin/medicines/${editingId}`, payload);
            } else {
                await api.post('/admin/medicines', payload);
            }

            await fetchMedicines();
            setIsModalOpen(false);
            resetForm();
        } catch (error: any) {
            console.error('Failed to save medicine:', error);
            alert(error.response?.data?.message || 'Failed to save medicine');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEdit = (medicine: any) => {
        setEditingId(medicine.id);
        setFormData({
            name: medicine.name,
            category: medicine.category,
            stock_quantity: medicine.stock_quantity,
            price: medicine.price,
            description: medicine.description || '',
            requires_prescription: medicine.requires_prescription
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this medicine?')) return;

        try {
            await api.delete(`/admin/medicines/${id}`);
            await fetchMedicines();
        } catch (error) {
            console.error('Failed to delete medicine:', error);
            alert('Failed to delete medicine');
        }
    };

    const resetForm = () => {
        setEditingId(null);
        setFormData({
            name: '',
            category: '',
            stock_quantity: '',
            price: '',
            description: '',
            requires_prescription: false
        });
    };

    const columns = [
        { header: 'Name', accessor: 'name' },
        { header: 'Category', accessor: 'category' },
        {
            header: 'Stock',
            accessor: 'stock_quantity',
            render: (row: any) => (
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${row.stock_quantity < 100 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                    }`}>
                    {row.stock_quantity} units
                </span>
            )
        },
        {
            header: 'Price',
            accessor: 'price',
            render: (row: any) => `$${Number(row.price).toFixed(2)}`
        },
        {
            header: 'Actions',
            accessor: 'actions',
            render: (row: any) => (
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => handleEdit(row)}
                        className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                    >
                        <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                        onClick={() => handleDelete(row.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
            )
        }
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Medicines Inventory</h1>
                    <p className="text-gray-500">Manage your pharmacy stock and pricing</p>
                </div>
                <button
                    onClick={() => { resetForm(); setIsModalOpen(true); }}
                    className="flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-lg shadow-indigo-500/30 transition-all transform hover:scale-105"
                >
                    <Plus className="w-5 h-5" />
                    Add Medicine
                </button>
            </div>

            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search medicines..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                    />
                </div>
                <button className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-700 font-medium transition-colors">
                    <Filter className="w-5 h-5" />
                    Filters
                </button>
            </div>

            <Table
                columns={columns}
                data={medicines.filter(m => m.name.toLowerCase().includes(searchTerm.toLowerCase()))}
                isLoading={isLoading}
                pagination={{
                    currentPage: 1,
                    totalPages: 1,
                    onPageChange: () => { }
                }}
            />

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingId ? "Edit Medicine" : "Add New Medicine"}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Medicine Name</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                            placeholder="e.g. Amoxicillin"
                            required
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                            <select
                                value={formData.category}
                                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                required
                            >
                                <option value="">Select Category</option>
                                <option value="Antibiotics">Antibiotics</option>
                                <option value="Painkillers">Painkillers</option>
                                <option value="Supplements">Supplements</option>
                                <option value="Antihistamines">Antihistamines</option>
                                <option value="Antacids">Antacids</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
                            <input
                                type="number"
                                value={formData.stock_quantity}
                                onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                placeholder="0"
                                required
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                            <input
                                type="number"
                                step="0.01"
                                value={formData.price}
                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                placeholder="0.00"
                                required
                            />
                        </div>
                        <div className="flex items-center pt-6">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={formData.requires_prescription}
                                    onChange={(e) => setFormData({ ...formData, requires_prescription: e.target.checked })}
                                    className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                                />
                                <span className="text-sm font-medium text-gray-700">Requires Prescription</span>
                            </label>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                            rows={3}
                            placeholder="Medicine details..."
                        ></textarea>
                    </div>
                    <div className="pt-4 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
                        >
                            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                            {editingId ? 'Update Medicine' : 'Add Medicine'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Medicines;
