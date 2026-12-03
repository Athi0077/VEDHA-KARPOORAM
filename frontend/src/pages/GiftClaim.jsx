import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  Gift,
  User,
  Phone,
  Ticket,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  Lock,
  ShoppingBag
} from 'lucide-react';
import { API_BASE_URL } from '../utils/api';
import { COUPON_MIN_AMOUNT, getGiftClaimUnlockStatus } from '../utils/couponHelper';

const GiftClaim = () => {
  const [gifts, setGifts] = useState([]);
  const [loadingGifts, setLoadingGifts] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    couponCode: '',
    gift: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedClaim, setSubmittedClaim] = useState(null);
  const { isUnlocked, totalPurchased, remainingToUnlock } = getGiftClaimUnlockStatus();
  const progressPercent = Math.min(100, Math.round((totalPurchased / COUPON_MIN_AMOUNT) * 100));

  useEffect(() => {
    const fetchGifts = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/gifts`);
        const list = Array.isArray(res.data) ? res.data : [];
        setGifts(list);
      } catch (err) {
        console.error('Failed to load gift options:', err);
        setError('Unable to load gift options right now. Please try again shortly.');
      } finally {
        setLoadingGifts(false);
      }
    };
    fetchGifts();
  }, []);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanPhone = formData.phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }

    if (!formData.couponCode.trim()) {
      setError('Please enter your Coupon Code.');
      return;
    }

    if (!formData.gift) {
      setError('Please select a gift from the dropdown.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/api/gift-claims`, {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        couponCode: formData.couponCode.trim(),
        gift: formData.gift
      });
      setSubmittedClaim(res.data.claim);
      setFormData({ name: '', phone: '', couponCode: '', gift: '' });
    } catch (err) {
      const msg = err.response?.data?.error || 'Could not submit your gift claim. Please check your details.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50/50 via-white to-orange-50/40 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center space-x-2 bg-amber-100 text-amber-800 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide uppercase mb-3">
            <Sparkles className="w-4 h-4" />
            <span>Purchase Offer Reward</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-gray-900">
            Claim Your Special Gift
          </h1>
          <p className="text-gray-600 mt-2 text-sm sm:text-base">
            Enter the Coupon Code from your purchase to select and claim your gift.
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-amber-100 p-6 sm:p-8">
          {!isUnlocked ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center mx-auto">
                <Lock className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-serif font-bold text-gray-900">
                Claim Gift Page Locked
              </h2>
              <p className="text-gray-600 text-sm max-w-md mx-auto">
                Purchase above <span className="font-semibold text-gray-900">₹{COUPON_MIN_AMOUNT}</span> to unlock the Gift Claim form and redeem your special gift.
              </p>

              <div className="max-w-sm mx-auto bg-amber-50/70 border border-amber-200/70 rounded-2xl p-4 space-y-2">
                <div className="flex justify-between text-xs font-semibold text-gray-700">
                  <span>Purchased: ₹{totalPurchased}</span>
                  <span>Target: ₹{COUPON_MIN_AMOUNT}</span>
                </div>
                <div className="w-full h-2.5 bg-amber-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-orange-600 rounded-full transition-all"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <p className="text-xs font-semibold text-amber-800 pt-1">
                  Purchase ₹{remainingToUnlock} more to unlock!
                </p>
              </div>

              <div className="pt-2">
                <Link
                  to="/offers"
                  className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 text-white font-semibold hover:from-amber-700 hover:to-orange-700 transition shadow-sm"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Shop Products</span>
                </Link>
              </div>
            </div>
          ) : submittedClaim ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h2 className="text-2xl font-serif font-bold text-gray-900">
                Gift Claim Submitted!
              </h2>
              <p className="text-gray-600 text-sm max-w-md mx-auto">
                Thank you, <span className="font-semibold text-gray-800">{submittedClaim.name}</span>. Your request for{' '}
                <span className="font-semibold text-amber-700">{submittedClaim.gift}</span> has been received and is pending verification.
              </p>

              <div className="bg-amber-50/60 border border-amber-100 rounded-2xl p-4 text-left text-sm space-y-1.5 max-w-md mx-auto">
                <div className="flex justify-between">
                  <span className="text-gray-500">Order ID:</span>
                  <span className="font-mono text-gray-800">{submittedClaim.orderId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Coupon Code:</span>
                  <span className="font-mono font-semibold text-amber-800">{submittedClaim.couponCode}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Selected Gift:</span>
                  <span className="font-semibold text-gray-900">{submittedClaim.gift}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Status:</span>
                  <span className="font-semibold text-amber-700">{submittedClaim.status}</span>
                </div>
              </div>

              <div className="pt-4 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setSubmittedClaim(null)}
                  className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition"
                >
                  Submit Another Claim
                </button>
                <Link
                  to="/orders"
                  className="px-5 py-2.5 rounded-xl bg-amber-600 text-white font-semibold hover:bg-amber-700 transition"
                >
                  View My Orders
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="flex items-start space-x-2.5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="Enter your name"
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    placeholder="Enter your 10-digit mobile number"
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-sm font-semibold text-gray-700">
                    Coupon Code <span className="text-red-500">*</span>
                  </label>
                  <Link to="/orders" className="text-xs text-amber-700 hover:underline font-medium">
                    Find in My Orders
                  </Link>
                </div>
                <div className="relative">
                  <Ticket className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={formData.couponCode}
                    onChange={(e) => handleChange('couponCode', e.target.value)}
                    placeholder="Paste your purchase coupon code"
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Select Your Gift <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Gift className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    required
                    disabled={loadingGifts || gifts.length === 0}
                    value={formData.gift}
                    onChange={(e) => handleChange('gift', e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm bg-white disabled:bg-gray-50 disabled:text-gray-400"
                  >
                    <option value="">
                      {loadingGifts
                        ? 'Loading available gifts...'
                        : gifts.length === 0
                        ? 'No gifts available right now'
                        : '-- Choose a gift --'}
                    </option>
                    {gifts.map((item) => (
                      <option key={item._id} value={item.name}>
                        {item.name}
                        {item.price !== undefined && item.price !== null ? ` (Worth ₹${item.price})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || loadingGifts || gifts.length === 0}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 text-white font-semibold shadow-sm hover:from-amber-700 hover:to-orange-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Submitting Claim...</span>
                  </>
                ) : (
                  <>
                    <Gift className="w-5 h-5" />
                    <span>Submit Gift Claim</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {gifts.length > 0 && (
          <div className="mt-10">
            <div className="text-center mb-5">
              <h2 className="text-2xl font-serif font-bold text-gray-900">
                Available Gifts
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Explore the gifts you can choose from — click any gift to select it in the form above.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {gifts.map((item) => {
                const isSelected = formData.gift === item.name;
                return (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => {
                      if (!submittedClaim) handleChange('gift', item.name);
                    }}
                    className={`text-left bg-white rounded-2xl border overflow-hidden shadow-xs hover:shadow-md transition ${
                      isSelected ? 'border-amber-500 ring-2 ring-amber-300' : 'border-amber-100'
                    }`}
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-40 object-cover bg-amber-50"
                      />
                    ) : (
                      <div className="w-full h-40 bg-amber-50 flex items-center justify-center text-amber-600">
                        <Gift className="w-10 h-10" />
                      </div>
                    )}
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 text-sm">{item.name}</h3>
                      {item.price !== undefined && item.price !== null && (
                        <p className="text-xs font-bold text-amber-700 mt-1">
                          Worth ₹{item.price}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GiftClaim;
