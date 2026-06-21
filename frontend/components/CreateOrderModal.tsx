import React, { useState } from 'react';

interface CreateOrderModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: { customerName: string; phone: string; product: string; stage: string }) => Promise<boolean>;
}

export const CreateOrderModal: React.FC<CreateOrderModalProps> = ({ isOpen, onClose, onSubmit }) => {
    const [customerName, setCustomerName] = useState('');
    const [phone, setPhone] = useState('');
    const [product, setProduct] = useState('');

    if (!isOpen) return null;

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!customerName || !phone || !product) {
            alert("Please fill out all order parameters.");
            return;
        }

        const success = await onSubmit({
            customerName,
            phone,
            product,
            stage: 'Pending Design' // Assessment specification requires initial entry placement logic
        });

        if (success) {
            // Clear forms out upon successful processing configurations
            setCustomerName('');
            setPhone('');
            setProduct('');
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl p-6 border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Log New Pipeline Order</h2>

                <form onSubmit={handleFormSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Customer Name</label>
                        <input
                            type="text"
                            maxLength={50} // Restricts name to 50 characters max
                            className="w-full p-2.5 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                            placeholder="e.g. Jane Doe"
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Contact Phone</label>
                        <input
                            type="text"
                            maxLength={20} // Restricts phone numbers
                            className="w-full p-2.5 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                            placeholder="e.g. 08012345678"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Product Description</label>
                        <input
                            type="text"
                            maxLength={100} // Restricts product names to 100 characters max
                            className="w-full p-2.5 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                            placeholder="e.g. Matte Canvas Frame"
                            value={product}
                            onChange={(e) => setProduct(e.target.value)}
                        />
                    </div>

                    <div className="flex gap-3 justify-end pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium shadow-sm transition-colors"
                        >
                            Initialize Order
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};