import { X, Gift, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { COUPON_MIN_AMOUNT, getRemainingForCoupon } from '../utils/couponHelper';

const CouponPopupModal = ({ isOpen, totalAmount, onClose }) => {
  if (!isOpen) return null;

  const remaining = getRemainingForCoupon(totalAmount);
  if (remaining <= 0) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-amber-100 p-6 sm:p-7 text-center">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close popup"
          className="absolute top-4 right-4 p-1.5 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-14 h-14 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center mx-auto mb-4">
          <Gift className="w-7 h-7" />
        </div>

        <h3 className="text-xl font-serif font-bold text-gray-900 mb-2">
          Unlock Your Gift Coupon Code!
        </h3>

        <p className="text-sm text-gray-600 mb-4 leading-relaxed">
          Your current order total is <span className="font-semibold text-gray-900">₹{totalAmount}</span>.
          Purchase <span className="font-bold text-amber-700">₹{remaining} more</span> (₹{COUPON_MIN_AMOUNT}+ per order) to get a Coupon Code!
        </p>

        <div className="flex flex-col sm:flex-row gap-3 mt-5">
          <Link
            to="/offers"
            onClick={onClose}
            className="flex-1 inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 text-white text-sm font-semibold hover:from-amber-700 hover:to-orange-700 transition"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Add More Items</span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 transition"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default CouponPopupModal;
