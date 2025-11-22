import { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, Loader2 } from 'lucide-react';
import Table from '../components/common/Table';
import Modal from '../components/common/Modal';
import api from '../services/api';

const FAQs = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [faqs, setFaqs] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);

    // Form State
    const [formData, setFormData] = useState({
        question: '',
        answer: '',
        category: ''
    });

    useEffect(() => {
        fetchFaqs();
    }, []);

    const fetchFaqs = async () => {
        try {
            setIsLoading(true);
            const response = await api.get('/admin/faqs');
            const faqsData = response.data.data || response.data.faqs || response.data || [];
            setFaqs(Array.isArray(faqsData) ? faqsData : []);
        } catch (error) {
            console.error('Failed to fetch FAQs:', error);
            setFaqs([]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const payload = {
                question: formData.question,
                answer: formData.answer,
                category: formData.category
            };

            if (editingId) {
                await api.put(`/admin/faqs/${editingId}`, payload);
            } else {
                await api.post('/admin/faqs', payload);
            }

            await fetchFaqs();
            setIsModalOpen(false);
            resetForm();
        } catch (error: any) {
            console.error('Failed to save FAQ:', error);
            alert(error.response?.data?.message || 'Failed to save FAQ');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEdit = (faq: any) => {
        setEditingId(faq.id);
        setFormData({
            question: faq.question,
            answer: faq.answer,
            category: faq.category || ''
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this FAQ?')) return;

        try {
            await api.delete(`/admin/faqs/${id}`);
            await fetchFaqs();
        } catch (error) {
            console.error('Failed to delete FAQ:', error);
            alert('Failed to delete FAQ');
        }
    };

    const resetForm = () => {
        setEditingId(null);
        setFormData({
            question: '',
            answer: '',
            category: ''
        });
    };

    const columns = [
        { header: 'Question', accessor: 'question' },
        { header: 'Category', accessor: 'category' },
        {
            header: 'Answer',
            accessor: 'answer',
            render: (row: any) => (
                <span className="line-clamp-2">{row.answer}</span>
            )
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
                    <h1 className="text-2xl font-bold text-gray-900">FAQs Management</h1>
                    <p className="text-gray-500">Manage frequently asked questions</p>
                </div>
                <button
                    onClick={() => { resetForm(); setIsModalOpen(true); }}
                    className="flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-lg shadow-indigo-500/30 transition-all transform hover:scale-105"
                >
                    <Plus className="w-5 h-5" />
                    Add FAQ
                </button>
            </div>

            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search FAQs..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                    />
                </div>
            </div>

            <Table
                columns={columns}
                data={faqs.filter(f => f.question.toLowerCase().includes(searchTerm.toLowerCase()))}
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
                title={editingId ? "Edit FAQ" : "Add New FAQ"}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Question</label>
                        <input
                            type="text"
                            value={formData.question}
                            onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                            placeholder="Enter question"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                        <select
                            value={formData.category}
                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                            required
                        >
                            <option value="">Select Category</option>
                            <option value="General">General</option>
                            <option value="Medicines">Medicines</option>
                            <option value="Orders">Orders</option>
                            <option value="Delivery">Delivery</option>
                            <option value="Prescriptions">Prescriptions</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Answer</label>
                        <textarea
                            value={formData.answer}
                            onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                            rows={5}
                            placeholder="Enter answer"
                            required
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
                            {editingId ? 'Update FAQ' : 'Add FAQ'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default FAQs;
