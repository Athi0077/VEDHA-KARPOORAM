export const COUPON_MIN_AMOUNT = 350;

export const getRemainingForCoupon = (totalAmount) => {
  const amount = Number(totalAmount) || 0;
  return amount >= COUPON_MIN_AMOUNT ? 0 : Math.max(0, COUPON_MIN_AMOUNT - amount);
};

export const getGiftClaimUnlockStatus = () => {
  try {
    const saved = JSON.parse(localStorage.getItem('vedha_orders') || '[]');
    const orders = Array.isArray(saved) ? saved : [];
    const totalPurchased = orders.reduce((sum, o) => sum + (Number(o?.totalAmount) || 0), 0);
    const hasCouponOrder = orders.some(
      (o) => Number(o?.totalAmount) >= COUPON_MIN_AMOUNT || Boolean(o?.couponCode)
    );
    const isUnlocked = hasCouponOrder || totalPurchased >= COUPON_MIN_AMOUNT;
    const remainingToUnlock = isUnlocked ? 0 : Math.max(0, COUPON_MIN_AMOUNT - totalPurchased);

    return {
      isUnlocked,
      totalPurchased,
      remainingToUnlock
    };
  } catch {
    return {
      isUnlocked: false,
      totalPurchased: 0,
      remainingToUnlock: COUPON_MIN_AMOUNT
    };
  }
};
