import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../utils/api';

export const useDeliveryCharge = () => {
  const [deliveryCharge, setDeliveryCharge] = useState(0);
  const [loadingDelivery, setLoadingDelivery] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const fetchDelivery = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/settings/delivery`);
        if (!cancelled) {
          setDeliveryCharge(Number(res.data?.deliveryCharge) || 0);
        }
      } catch (err) {
        console.error('Failed to fetch delivery charge:', err);
      } finally {
        if (!cancelled) setLoadingDelivery(false);
      }
    };
    fetchDelivery();
    return () => {
      cancelled = true;
    };
  }, []);

  return { deliveryCharge, loadingDelivery };
};
