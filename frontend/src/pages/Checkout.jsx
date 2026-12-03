import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ShieldCheck, MapPin } from 'lucide-react';
import { useDeliveryCharge } from '../hooks/useDeliveryCharge';

const Checkout = () => {
  const { cartTotal } = useCart();
  const { deliveryCharge } = useDeliveryCharge();
  const finalTotal = cartTotal + deliveryCharge;
  const navigate = useNavigate();
  const [formData, setFormData] = useState(() => {
    try {
      const savedProfile = JSON.parse(localStorage.getItem('vedha_user_profile') || 'null');
      if (savedProfile) return savedProfile;
      const savedOrders = JSON.parse(localStorage.getItem('vedha_orders') || '[]');
      if (savedOrders.length > 0 && savedOrders[0]?.customer) {
        return {
          name: savedOrders[0].customer.name || '',
          email: savedOrders[0].customer.email || '',
          phone: savedOrders[0].customer.phone || '',
          address: savedOrders[0].customer.address || '',
          landmark: savedOrders[0].customer.landmark || '',
          pincode: savedOrders[0].customer.pincode || ''
        };
      }
    } catch (e) {
      console.error(e);
    }
    return {
      name: '',
      email: '',
      phone: '',
      address: '',
      landmark: '',
      pincode: ''
    };
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    try {
      localStorage.setItem('vedha_user_profile', JSON.stringify(formData));
    } catch (err) {
      console.error('Failed to save profile on checkout:', err);
    }
    navigate('/payment', { state: { customer: formData } });
  };

  return (
    <div className="py-12 bg-gray-50 min-h-screen animate-in fade-in">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-serif text-amber-950 mb-2">Delivery Details</h1>
          <p className="text-gray-600">Please provide your details to complete the order.</p>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                <input required type="text" name="name" value={formData.name} onChange={handleChange} className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all" placeholder="Enter your full name" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
                <input required type="email" name="email" value={formData.email} onChange={handleChange} className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all" placeholder="Enter your email" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
              <input required type="tel" name="phone" value={formData.phone} onChange={handleChange} className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all" placeholder="Enter your mobile number" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Address *</label>
              <textarea required rows="3" name="address" value={formData.address} onChange={handleChange} className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all" placeholder="House/Flat No, Street, Area"></textarea>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Landmark (Optional)</label>
                <input type="text" name="landmark" value={formData.landmark} onChange={handleChange} className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all" placeholder="Near by landmark" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Pincode *</label>
                <input required type="text" name="pincode" value={formData.pincode} onChange={handleChange} className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all" placeholder="e.g. 600001" />
              </div>
            </div>

            <div className="pt-6 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-col space-y-0.5">
                <div className="text-xs text-gray-500 flex items-center space-x-3">
                  <span>Product: <strong className="text-gray-800">₹{cartTotal}</strong></span>
                  <span>•</span>
                  <span>Delivery: <strong className="text-gray-800">{deliveryCharge > 0 ? `₹${deliveryCharge}` : 'Free'}</strong></span>
                </div>
                <span className="text-gray-500 text-sm">Total Amount to Pay</span>
                <span className="text-2xl font-bold text-amber-900">₹{finalTotal}</span>
              </div>
              <button type="submit" className="bg-amber-800 hover:bg-amber-900 text-white py-3 px-8 rounded-xl font-medium shadow-md hover:shadow-lg transition-all flex items-center space-x-2">
                <span>Proceed to Payment</span>
                <ShieldCheck className="w-5 h-5" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
