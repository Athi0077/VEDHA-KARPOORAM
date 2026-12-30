import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Plus, Edit2, Trash2, Package, ListOrdered, LogOut, Banknote, Copy, Check, Sparkles, Gift, CheckCircle, Calendar, Clock, Ticket, Megaphone, Upload, Truck } from 'lucide-react';
import { API_BASE_URL } from '../utils/api';
import {
  ADMIN_RELIGION_OPTIONS,
  normalizeProductReligion,
  getReligionBadgeMeta,
  matchesReligion
} from '../utils/religionConfig';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [prices, setPrices] = useState([]);
  const [productReligionFilter, setProductReligionFilter] = useState('all');
  
  const [formData, setFormData] = useState({ name: '', description: '', price: '', originalPrice: '', image: '', bulletPoints: [], weightVariants: [], religion: 'hindu' });
  const [editingId, setEditingId] = useState(null);
  const [newBulletPoint, setNewBulletPoint] = useState('');
  const [newWeightVariant, setNewWeightVariant] = useState({ weight: '', price: '', originalPrice: '' });
  
  const [priceData, setPriceData] = useState({ title: '', amount: '', description: '', image: '' });
  const [editingPriceId, setEditingPriceId] = useState(null);

  // Participate Product state
  const [participateData, setParticipateData] = useState({
    name: '',
    price: '',
    originalPrice: '',
    description: '',
    image: ''
  });
  const [participateUploading, setParticipateUploading] = useState(false);
  const [participateSaved, setParticipateSaved] = useState(false);

  // Gift Options & Claims state
  const [giftOptions, setGiftOptions] = useState([]);
  const [newGiftName, setNewGiftName] = useState('');
  const [newGiftPrice, setNewGiftPrice] = useState('');
  const [newGiftImage, setNewGiftImage] = useState('');
  const [giftUploading, setGiftUploading] = useState(false);
  const [giftError, setGiftError] = useState('');
  const [giftClaims, setGiftClaims] = useState([]);

  // Announcements state
  const [announcements, setAnnouncements] = useState([]);
  const [announcementForm, setAnnouncementForm] = useState({
    title: '',
    message: '',
    image: '',
    isActive: true
  });
  const [editingAnnouncementId, setEditingAnnouncementId] = useState(null);
  const [announcementUploading, setAnnouncementUploading] = useState(false);
  const [announcementError, setAnnouncementError] = useState('');

  // Delivery Charge state
  const [deliveryChargeInput, setDeliveryChargeInput] = useState('0');
  const [deliverySaved, setDeliverySaved] = useState(false);
  
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/admin/login');
    } else {
      fetchProducts();
      fetchOrders();
      fetchPrices();
      fetchParticipateProduct();
      fetchGiftOptions();
      fetchGiftClaims();
      fetchAnnouncements();
      fetchDeliverySetting();
    }
  }, [navigate]);

  const fetchProducts = async () => {
    try {
      const res = await axios.get('https://vedha-karpooram.onrender.com/api/products');
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await axios.get('https://vedha-karpooram.onrender.com/api/orders');
      setOrders(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const [copiedCouponId, setCopiedCouponId] = useState(null);

  const getCustomerId = (order) => {
    if (order.customerId) return order.customerId;
    if (!order._id) return '7492015';
    let hash = 0;
    for (let i = 0; i < order._id.length; i++) {
      hash = (hash << 5) - hash + order._id.charCodeAt(i);
      hash |= 0;
    }
    const num = (Math.abs(hash) % 9000000) + 1000000;
    return num.toString();
  };

  const getCouponCode = (order) => {
    if (order.couponCode) return order.couponCode;
    if (!order._id) return 'shrdufg453';
    const letters = 'abcdefghijklmnopqrstuvwxyz';
    let hash = 0;
    for (let i = 0; i < order._id.length; i++) {
      hash = (hash << 5) - hash + order._id.charCodeAt(i);
      hash |= 0;
    }
    let absHash = Math.abs(hash);
    let str = '';
    for (let i = 0; i < 7; i++) {
      const idx = (absHash + i * 7 + (order._id.charCodeAt(i % order._id.length) || 0)) % 26;
      str += letters[idx];
    }
    const digits = ((absHash % 900) + 100).toString();
    return str + digits;
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setOrders(prev =>
        prev.map(o => (o._id === orderId ? { ...o, status: newStatus } : o))
      );
      await axios.put(`https://vedha-karpooram.onrender.com/api/orders/${orderId}`, {
        status: newStatus
      });
    } catch (err) {
      console.error('Failed to update status on server:', err);
      alert('Could not update status on server. Please try again.');
      fetchOrders();
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to delete this order?')) return;
    try {
      setOrders(prev => prev.filter(o => o._id !== orderId));
      await axios.delete(`https://vedha-karpooram.onrender.com/api/orders/${orderId}`);
    } catch (err) {
      console.error('Failed to delete order on server:', err);
      alert('Could not delete order on server.');
      fetchOrders();
    }
  };

  const copyCoupon = (code, id) => {
    navigator.clipboard.writeText(code);
    setCopiedCouponId(id);
    setTimeout(() => setCopiedCouponId(null), 2000);
  };

  const fetchPrices = async () => {
    try {
      const res = await axios.get('https://vedha-karpooram.onrender.com/api/prices');
      setPrices(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchParticipateProduct = async () => {
    try {
      const res = await axios.get('https://vedha-karpooram.onrender.com/api/participate-product');
      if (res.data) {
        setParticipateData({
          name: res.data.name || '',
          price: res.data.price !== undefined ? res.data.price : '',
          originalPrice: res.data.originalPrice !== undefined ? res.data.originalPrice : '',
          description: res.data.description || '',
          image: res.data.image || ''
        });
      }
    } catch (err) {
      console.error('Failed to load participate product:', err);
    }
  };

  const fetchGiftOptions = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/gifts?all=true`);
      setGiftOptions(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Failed to load gift options:', err);
    }
  };

  const fetchGiftClaims = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/gift-claims`);
      setGiftClaims(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Failed to load gift claims:', err);
    }
  };

  const uploadToCloudinary = async (file, setBusy) => {
    const data = new FormData();
    data.append('image', file);
    setBusy(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/api/upload`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return res.data.imageUrl || '';
    } finally {
      setBusy(false);
    }
  };

  const handleGiftImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadToCloudinary(file, setGiftUploading);
      setNewGiftImage(url);
    } catch (err) {
      console.error('Failed to upload gift image:', err);
      setGiftError('Image upload failed. Please try again.');
    }
  };

  const handleAddGift = async (e) => {
    e.preventDefault();
    setGiftError('');
    const trimmed = newGiftName.trim();
    if (!trimmed) return;
    try {
      await axios.post(`${API_BASE_URL}/api/gifts`, {
        name: trimmed,
        image: newGiftImage.trim(),
        ...(newGiftPrice !== '' ? { price: Number(newGiftPrice) } : {})
      });
      setNewGiftName('');
      setNewGiftPrice('');
      setNewGiftImage('');
      fetchGiftOptions();
    } catch (err) {
      setGiftError(err.response?.data?.error || 'Failed to add gift option');
    }
  };

  const handleToggleGift = async (gift) => {
    try {
      await axios.put(`${API_BASE_URL}/api/gifts/${gift._id}`, { isActive: !gift.isActive });
      fetchGiftOptions();
    } catch (err) {
      console.error('Failed to toggle gift option:', err);
    }
  };

  const handleDeleteGift = async (id) => {
    if (!window.confirm('Delete this gift option?')) return;
    try {
      await axios.delete(`${API_BASE_URL}/api/gifts/${id}`);
      fetchGiftOptions();
    } catch (err) {
      console.error('Failed to delete gift option:', err);
    }
  };

  const handleClaimStatusChange = async (claimId, status) => {
    try {
      await axios.patch(`${API_BASE_URL}/api/gift-claims/${claimId}`, { status });
      setGiftClaims((prev) =>
        prev.map((c) => (c._id === claimId ? { ...c, status } : c))
      );
    } catch (err) {
      console.error('Failed to update claim status:', err);
      alert('Failed to update claim status');
    }
  };

  const fetchAnnouncements = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/announcements?all=true`);
      setAnnouncements(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Failed to load announcements:', err);
    }
  };

  const handleAnnouncementImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadToCloudinary(file, setAnnouncementUploading);
      setAnnouncementForm((prev) => ({ ...prev, image: url }));
    } catch (err) {
      console.error('Failed to upload announcement image:', err);
      setAnnouncementError('Image upload failed. Please try again.');
    }
  };

  const handleSaveAnnouncement = async (e) => {
    e.preventDefault();
    setAnnouncementError('');
    try {
      if (editingAnnouncementId) {
        await axios.put(`${API_BASE_URL}/api/announcements/${editingAnnouncementId}`, announcementForm);
      } else {
        await axios.post(`${API_BASE_URL}/api/announcements`, announcementForm);
      }
      setAnnouncementForm({ title: '', message: '', image: '', isActive: true });
      setEditingAnnouncementId(null);
      fetchAnnouncements();
    } catch (err) {
      setAnnouncementError(err.response?.data?.error || 'Failed to save announcement');
    }
  };

  const handleEditAnnouncement = (item) => {
    setEditingAnnouncementId(item._id);
    setAnnouncementForm({
      title: item.title || '',
      message: item.message || '',
      image: item.image || '',
      isActive: item.isActive !== undefined ? item.isActive : true
    });
    setAnnouncementError('');
  };

  const handleToggleAnnouncement = async (item) => {
    try {
      await axios.put(`${API_BASE_URL}/api/announcements/${item._id}`, { isActive: !item.isActive });
      fetchAnnouncements();
    } catch (err) {
      console.error('Failed to toggle announcement:', err);
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;
    try {
      await axios.delete(`${API_BASE_URL}/api/announcements/${id}`);
      if (editingAnnouncementId === id) {
        setEditingAnnouncementId(null);
        setAnnouncementForm({ title: '', message: '', image: '', isActive: true });
      }
      fetchAnnouncements();
    } catch (err) {
      console.error('Failed to delete announcement:', err);
    }
  };

  const fetchDeliverySetting = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/settings/delivery`);
      setDeliveryChargeInput(String(res.data?.deliveryCharge ?? 0));
    } catch (err) {
      console.error('Failed to load delivery charge:', err);
    }
  };

  const handleSaveDeliveryCharge = async (e) => {
    e.preventDefault();
    try {
      const val = Number(deliveryChargeInput) || 0;
      await axios.post(`${API_BASE_URL}/api/settings/delivery`, { deliveryCharge: val });
      setDeliverySaved(true);
      setTimeout(() => setDeliverySaved(false), 3000);
    } catch (err) {
      console.error('Failed to save delivery charge:', err);
      alert(err.response?.data?.error || 'Failed to save delivery charge');
    }
  };

  const handleParticipateSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('https://vedha-karpooram.onrender.com/api/participate-product', participateData);
      setParticipateSaved(true);
      setTimeout(() => setParticipateSaved(false), 3000);
      alert('Participate Product updated successfully! It is now live on the Terms & Conditions page.');
    } catch (err) {
      console.error('Failed to save participate product:', err);
      alert('Failed to save participate product. Please try again.');
    }
  };

  const handleParticipateImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const data = new FormData();
    data.append('image', file);

    setParticipateUploading(true);
    try {
      const res = await axios.post('https://vedha-karpooram.onrender.com/api/upload', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setParticipateData(prev => ({ ...prev, image: res.data.imageUrl }));
    } catch (err) {
      console.error(err);
      alert('Failed to upload image. You can also paste an image URL directly.');
    } finally {
      setParticipateUploading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin/login');
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const data = new FormData();
    data.append('image', file);

    setUploading(true);
    try {
      const res = await axios.post('https://vedha-karpooram.onrender.com/api/upload', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setFormData({ ...formData, image: res.data.imageUrl });
    } catch (err) {
      console.error(err);
      alert('Failed to upload image. Please check Cloudinary keys in .env');
    } finally {
      setUploading(false);
    }
  };

  const getDefaultBulletPoints = (product) => {
    const lower = (product?.name || '').toLowerCase();
    if (lower.includes('karpuram') || lower.includes('camphor')) {
      return [
        "100% Pure Devotional Camphor: Authentic Bhimseni camphor formulation",
        "Zero Ash Flame: Burns completely smokeless without black residue",
        "Spiritual Fragrance: Purifies indoor air and invites positive devotional energy"
      ];
    }
    if (lower.includes('all in one') || lower.includes('combo') || lower.includes('pack')) {
      return [
        "7 Sacred Pooja Items in One: Complete festival & daily worship kit",
        "Individually Packed: Handy 50g packs of Camphor, Kumkum, Turmeric, Vibhuti, Sandal & Sambrani",
        "Best Festive Value: Saves time and ensures untouched devotional sanctity"
      ];
    }
    if (lower.includes('kungumam') || lower.includes('kumkum')) {
      return [
        "100% Pure Temple Grade: Traditional sacred red kumkum formulation",
        "Auspicious Divine Blessing: Ideal for daily worship, sumangali pooja & festivals",
        "Natural & Safe: Sourced from pure turmeric and sacred botanicals"
      ];
    }
    if (lower.includes('manjal') || lower.includes('turmeric')) {
      return [
        "100% Pure Natural Turmeric: Handpicked high-curcumin golden haldi",
        "Auspicious Pooja Essential: Perfect for abhishekams, mangala snaanam & rituals",
        "Divine Fresh Aroma: Fresh sacred fragrance without artificial colors"
      ];
    }
    if (lower.includes('thiruneeru') || lower.includes('vibhuti')) {
      return [
        "Sacred Cow-Bhasma Vibhuti: Prepared through traditional Vedic methods",
        "Cooling Divine Ash: Brings peace of mind, positivity and spiritual focus",
        "Pure & Unadulterated: Completely chemical-free traditional temple ash"
      ];
    }
    if (lower.includes('sambrani') || lower.includes('dhoop')) {
      return [
        "Pure Benzoin Resin: Traditional aromatic cup sambrani formulation",
        "Aura Cleansing Smoke: Purifies home energy and dispels negativity",
        "Long-Lasting Fragrance: Soothing temple aroma for daily evening prayers"
      ];
    }
    if (lower.includes('santhanam') || lower.includes('sandhanam') || lower.includes('sandal')) {
      return [
        "Pure Sandalwood Formulation: Genuine cooling chandan paste & powder",
        "Sacred Deity Abhishekams: Ideal for applying on deities, forehead & yantras",
        "Soothing Divine Fragrance: Calms senses and elevates spiritual focus"
      ];
    }
    return [
      "100% Pure & Sacred: Authentic devotional formulation",
      "Traditional Temple Quality: Crafted for sacred daily pooja & rituals",
      "Divine Purity Guaranteed: Chemical-free and safe for worship"
    ];
  };

  const getStoredBullets = (id) => {
    try {
      const saved = JSON.parse(localStorage.getItem('vedha_custom_bullet_points') || '{}');
      return saved[id] || null;
    } catch {
      return null;
    }
  };

  const saveBulletsToLocalStorage = (key, bullets) => {
    try {
      const saved = JSON.parse(localStorage.getItem('vedha_custom_bullet_points') || '{}');
      saved[key] = bullets;
      localStorage.setItem('vedha_custom_bullet_points', JSON.stringify(saved));
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
  };

  const handleAddBulletPoint = (e) => {
    if (e) e.preventDefault();
    const trimmed = newBulletPoint.trim();
    if (!trimmed) return;
    const currentPoints = Array.isArray(formData.bulletPoints) ? formData.bulletPoints : [];
    setFormData(prev => ({
      ...prev,
      bulletPoints: [...currentPoints, trimmed]
    }));
    setNewBulletPoint('');
  };

  const handleRemoveBulletPoint = (indexToRemove) => {
    const currentPoints = Array.isArray(formData.bulletPoints) ? formData.bulletPoints : [];
    setFormData(prev => ({
      ...prev,
      bulletPoints: currentPoints.filter((_, idx) => idx !== indexToRemove)
    }));
  };

  const handleAddWeightVariant = () => {
    const weight = String(newWeightVariant.weight || '').trim();
    const price = Number(newWeightVariant.price);
    const originalPrice = newWeightVariant.originalPrice ? Number(newWeightVariant.originalPrice) : undefined;
    if (!weight || !price || price <= 0) return;

    const currentVariants = Array.isArray(formData.weightVariants) ? formData.weightVariants : [];
    const nextVariant = originalPrice ? { weight, price, originalPrice } : { weight, price };
    const existingIdx = currentVariants.findIndex(v => v.weight.toLowerCase() === weight.toLowerCase());
    const updatedVariants = existingIdx > -1
      ? currentVariants.map((v, idx) => (idx === existingIdx ? nextVariant : v))
      : [...currentVariants, nextVariant];

    setFormData(prev => ({
      ...prev,
      weightVariants: updatedVariants,
      price: prev.price || String(price),
      originalPrice: prev.originalPrice || (originalPrice ? String(originalPrice) : '')
    }));
    setNewWeightVariant({ weight: '', price: '', originalPrice: '' });
  };

  const handleRemoveWeightVariant = (indexToRemove) => {
    const currentVariants = Array.isArray(formData.weightVariants) ? formData.weightVariants : [];
    setFormData(prev => ({
      ...prev,
      weightVariants: currentVariants.filter((_, idx) => idx !== indexToRemove)
    }));
  };

  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    try {
      const cleanedVariants = (Array.isArray(formData.weightVariants) ? formData.weightVariants : [])
        .filter(v => v && String(v.weight || '').trim() !== '' && Number(v.price) > 0)
        .map(v => ({
          weight: String(v.weight).trim(),
          price: Number(v.price),
          ...(v.originalPrice ? { originalPrice: Number(v.originalPrice) } : {})
        }));

      const fallbackPrice = cleanedVariants.length > 0 ? cleanedVariants[0].price : formData.price;
      const fallbackOriginal = cleanedVariants.length > 0 && !formData.originalPrice
        ? cleanedVariants[0].originalPrice
        : formData.originalPrice;

      const payload = {
        ...formData,
        price: Number(formData.price || fallbackPrice),
        ...(fallbackOriginal ? { originalPrice: Number(fallbackOriginal) } : {}),
        bulletPoints: Array.isArray(formData.bulletPoints) ? formData.bulletPoints : [],
        weightVariants: cleanedVariants,
        religion: normalizeProductReligion(formData.religion)
      };

      let targetId = editingId;
      if (editingId) {
        await axios.put(`https://vedha-karpooram.onrender.com/api/products/${editingId}`, payload);
        targetId = editingId;
      } else {
        const res = await axios.post('https://vedha-karpooram.onrender.com/api/products', payload);
        targetId = res.data?._id;
      }

      if (targetId) {
        saveBulletsToLocalStorage(targetId, payload.bulletPoints);
      }
      if (payload.name) {
        saveBulletsToLocalStorage(payload.name, payload.bulletPoints);
      }

      setFormData({ name: '', description: '', price: '', originalPrice: '', image: '', bulletPoints: [], weightVariants: [], religion: 'hindu' });
      setNewBulletPoint('');
      setNewWeightVariant({ weight: '', price: '', originalPrice: '' });
      setEditingId(null);
      fetchProducts();
      alert('Product saved successfully!');
    } catch (err) {
      console.error(err);
      if (editingId) {
        saveBulletsToLocalStorage(editingId, formData.bulletPoints);
        if (formData.name) saveBulletsToLocalStorage(formData.name, formData.bulletPoints);
        alert('Product bullet points saved successfully!');
        fetchProducts();
      }
    }
  };

  const handleEdit = (prod) => {
    const localBullets = getStoredBullets(prod._id) || getStoredBullets(prod.name);
    const existingBullets = (Array.isArray(prod.bulletPoints) && prod.bulletPoints.length > 0)
      ? prod.bulletPoints
      : (localBullets || getDefaultBulletPoints(prod));

    setFormData({
      ...prod,
      bulletPoints: existingBullets || [],
      weightVariants: Array.isArray(prod.weightVariants) ? prod.weightVariants : [],
      religion: normalizeProductReligion(prod.religion)
    });
    setEditingId(prod._id);
    setNewBulletPoint('');
    setNewWeightVariant({ weight: '', price: '', originalPrice: '' });
  };

  const handleDelete = async (id) => {
    if(window.confirm('Are you sure you want to delete this product?')) {
      try {
        await axios.delete(`https://vedha-karpooram.onrender.com/api/products/${id}`);
        fetchProducts();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleSubmitPrice = async (e) => {
    e.preventDefault();
    try {
      if (editingPriceId) {
        await axios.put(`https://vedha-karpooram.onrender.com/api/prices/${editingPriceId}`, priceData);
      } else {
        await axios.post('https://vedha-karpooram.onrender.com/api/prices', priceData);
      }
      setPriceData({ title: '', amount: '', description: '', image: '' });
      setEditingPriceId(null);
      fetchPrices();
    } catch (err) {
      console.error(err);
    }
  };

  const handlePriceImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const data = new FormData();
    data.append('image', file);

    setUploading(true);
    try {
      const res = await axios.post('https://vedha-karpooram.onrender.com/api/upload', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setPriceData({ ...priceData, image: res.data.imageUrl });
    } catch (err) {
      console.error(err);
      alert('Failed to upload image. Please check Cloudinary keys in .env');
    } finally {
      setUploading(false);
    }
  };

  const handleEditPrice = (item) => {
    setPriceData(item);
    setEditingPriceId(item._id);
  };

  const handleDeletePrice = async (id) => {
    if(window.confirm('Are you sure you want to delete this price tier?')) {
      try {
        await axios.delete(`https://vedha-karpooram.onrender.com/api/prices/${id}`);
        fetchPrices();
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen pb-20">
      {/* Admin Header */}
      <div className="bg-amber-950 text-white py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-2xl font-serif tracking-wide">Admin Dashboard</h1>
          <button onClick={handleLogout} className="flex items-center space-x-2 bg-amber-900 hover:bg-amber-800 px-4 py-2 rounded-lg transition-colors">
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="md:col-span-1 space-y-2">
          <button 
            onClick={() => setActiveTab('products')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'products' ? 'bg-amber-100 text-amber-900' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-100'}`}
          >
            <Package className="w-5 h-5" />
            <span>Products</span>
          </button>
          <button 
            onClick={() => setActiveTab('prices')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'prices' ? 'bg-amber-100 text-amber-900' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-100'}`}
          >
            <Banknote className="w-5 h-5" />
            <span>Price List</span>
          </button>
          <button 
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'orders' ? 'bg-amber-100 text-amber-900' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-100'}`}
          >
            <ListOrdered className="w-5 h-5" />
            <span>Orders</span>
          </button>
          <button 
            onClick={() => setActiveTab('participate')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'participate' ? 'bg-amber-100 text-amber-900 font-semibold' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-100'}`}
          >
            <Sparkles className="w-5 h-5 text-amber-700" />
            <span>Participate Product</span>
          </button>
          <button 
            onClick={() => setActiveTab('gifts')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'gifts' ? 'bg-amber-100 text-amber-900 font-semibold' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-100'}`}
          >
            <Gift className="w-5 h-5 text-amber-700" />
            <span>Gift Options</span>
          </button>
          <button 
            onClick={() => setActiveTab('claims')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'claims' ? 'bg-amber-100 text-amber-900 font-semibold' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-100'}`}
          >
            <div className="flex items-center space-x-3">
              <Ticket className="w-5 h-5 text-amber-700" />
              <span>Gift Claims</span>
            </div>
            {giftClaims.filter((c) => c.status === 'Pending').length > 0 && (
              <span className="text-xs font-bold bg-amber-600 text-white px-2 py-0.5 rounded-full">
                {giftClaims.filter((c) => c.status === 'Pending').length}
              </span>
            )}
          </button>
          <button 
            onClick={() => setActiveTab('announcements')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'announcements' ? 'bg-amber-100 text-amber-900 font-semibold' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-100'}`}
          >
            <Megaphone className="w-5 h-5 text-amber-700" />
            <span>Announcements</span>
          </button>
          <button 
            onClick={() => setActiveTab('delivery')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'delivery' ? 'bg-amber-100 text-amber-900 font-semibold' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-100'}`}
          >
            <Truck className="w-5 h-5 text-amber-700" />
            <span>Delivery Charge</span>
          </button>
        </div>

        {/* Content */}
        <div className="md:col-span-3">
          {activeTab === 'products' && (
            <div className="space-y-8 animate-in fade-in">
              {/* Product Form */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-serif text-gray-900 mb-6">{editingId ? 'Edit Product' : 'Add New Product'}</h2>
                <form onSubmit={handleSubmitProduct} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
                      <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-2 rounded-lg bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-amber-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Product Image (URL or Upload)</label>
                      <input type="text" placeholder="Paste image URL" value={formData.image} onChange={e => setFormData({...formData, image: e.target.value})} className="w-full mb-2 px-4 py-2 text-sm rounded-lg bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-amber-500" />
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="w-full px-4 py-2 rounded-lg bg-gray-50 border border-gray-200 focus:outline-none file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-amber-100 file:text-amber-700 hover:file:bg-amber-200" />
                      {uploading && <p className="text-xs text-amber-600 mt-1">Uploading image...</p>}
                      {formData.image && !uploading && (
                        <div className="mt-2 h-16 w-16 relative">
                          <img src={formData.image} alt="Preview" className="h-full w-full object-cover rounded-lg border border-gray-200" />
                        </div>
                      )}
                    </div>
                  </div>
                  {/* Religion / Store Category Selector */}
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <label className="block text-sm font-semibold text-gray-900">
                          Religion / Store Category <span className="text-red-500">*</span>
                        </label>
                        <p className="text-xs text-gray-500">
                          Choose which store tab displays this product on the website.
                        </p>
                      </div>
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${getReligionBadgeMeta(formData.religion).badgeClass}`}>
                        Selected: {getReligionBadgeMeta(formData.religion).label}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {ADMIN_RELIGION_OPTIONS.map((option) => {
                        const isSelected = normalizeProductReligion(formData.religion) === option.id;
                        const activeStyles = {
                          hindu: 'bg-orange-600 text-white border-orange-600 shadow-sm',
                          muslim: 'bg-emerald-700 text-white border-emerald-700 shadow-sm',
                          christian: 'bg-sky-900 text-white border-sky-900 shadow-sm',
                          all: 'bg-purple-700 text-white border-purple-700 shadow-sm'
                        };
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => setFormData({ ...formData, religion: option.id })}
                            className={`px-3 py-2.5 rounded-lg text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                              isSelected
                                ? activeStyles[option.id]
                                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
                            }`}
                          >
                            {option.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Base / Default Price (₹) {(formData.weightVariants || []).length > 0 && <span className="text-xs text-gray-400">(auto-filled from 1st weight if empty)</span>}
                      </label>
                      <input required={(formData.weightVariants || []).length === 0} type="number" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full px-4 py-2 rounded-lg bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-amber-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Original Price (₹)</label>
                      <input type="number" value={formData.originalPrice} onChange={e => setFormData({...formData, originalPrice: e.target.value})} className="w-full px-4 py-2 rounded-lg bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-amber-500" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea required rows="2" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full px-4 py-2 rounded-lg bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-amber-500"></textarea>
                  </div>

                  {/* Bullet Points / Specifications Input Section */}
                  <div className="bg-amber-50/60 p-4 rounded-xl border border-amber-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="block text-sm font-semibold text-amber-950">
                          Product Bullet Points (Features on Website)
                        </label>
                        <p className="text-xs text-gray-500">
                          Add custom bullet points that appear on the product card (e.g., "Heading: Details")
                        </p>
                      </div>
                      <span className="text-xs font-bold bg-amber-100 text-amber-900 px-2.5 py-1 rounded-full border border-amber-300">
                        {(formData.bulletPoints || []).length} Points Added
                      </span>
                    </div>

                    {/* Input with "Add Point" Button */}
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder="Type bullet point (e.g. 100% Pure: Authentic temple formulation)" 
                        value={newBulletPoint} 
                        onChange={(e) => setNewBulletPoint(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddBulletPoint();
                          }
                        }}
                        className="flex-1 px-4 py-2 text-sm rounded-lg bg-white border border-amber-300 focus:ring-2 focus:ring-amber-500"
                      />
                      <button
                        type="button"
                        onClick={handleAddBulletPoint}
                        className="px-4 py-2 bg-amber-800 hover:bg-amber-900 text-white font-medium text-sm rounded-lg shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Point</span>
                      </button>
                    </div>

                    {/* Bullet Points List */}
                    {Array.isArray(formData.bulletPoints) && formData.bulletPoints.length > 0 ? (
                      <ul className="space-y-2 pt-1 max-h-56 overflow-y-auto">
                        {formData.bulletPoints.map((point, idx) => (
                          <li 
                            key={idx}
                            className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-amber-200 text-xs sm:text-sm text-gray-800 gap-2 shadow-2xs"
                          >
                            <div className="flex items-center gap-2 flex-1 min-w-0">
                              <span className="w-2 h-2 rounded-full bg-orange-500 flex-shrink-0"></span>
                              <span className="truncate">{point}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveBulletPoint(idx)}
                              className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors cursor-pointer"
                              title="Delete this point"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-gray-500 italic">
                        No custom bullet points added yet. Type a bullet point above and click "Add Point".
                      </p>
                    )}
                  </div>

                  {/* Weight Categories & Pricing Section */}
                  <div className="bg-orange-50/50 p-4 rounded-xl border border-orange-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="block text-sm font-semibold text-amber-950">
                          Weight Categories &amp; Prices (e.g. 50g, 100g, 1kg)
                        </label>
                        <p className="text-xs text-gray-500">
                          Add weight options with separate prices. Users can select a weight to see its price.
                        </p>
                      </div>
                      <span className="text-xs font-bold bg-orange-100 text-orange-900 px-2.5 py-1 rounded-full border border-orange-300">
                        {(formData.weightVariants || []).length} Weights
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                      <input
                        type="text"
                        placeholder="Weight (e.g. 100g, 1kg)"
                        value={newWeightVariant.weight}
                        onChange={(e) => setNewWeightVariant(prev => ({ ...prev, weight: e.target.value }))}
                        className="px-3 py-2 text-sm rounded-lg bg-white border border-orange-300 focus:ring-2 focus:ring-amber-500"
                      />
                      <input
                        type="number"
                        placeholder="Price (₹)"
                        value={newWeightVariant.price}
                        onChange={(e) => setNewWeightVariant(prev => ({ ...prev, price: e.target.value }))}
                        className="px-3 py-2 text-sm rounded-lg bg-white border border-orange-300 focus:ring-2 focus:ring-amber-500"
                      />
                      <input
                        type="number"
                        placeholder="Original Price (₹, opt)"
                        value={newWeightVariant.originalPrice}
                        onChange={(e) => setNewWeightVariant(prev => ({ ...prev, originalPrice: e.target.value }))}
                        className="px-3 py-2 text-sm rounded-lg bg-white border border-orange-300 focus:ring-2 focus:ring-amber-500"
                      />
                      <button
                        type="button"
                        onClick={handleAddWeightVariant}
                        className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-medium text-sm rounded-lg shadow-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Weight</span>
                      </button>
                    </div>

                    {Array.isArray(formData.weightVariants) && formData.weightVariants.length > 0 ? (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {formData.weightVariants.map((variant, idx) => (
                          <div
                            key={`${variant.weight}-${idx}`}
                            className="inline-flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-orange-200 text-xs sm:text-sm text-gray-800 shadow-2xs"
                          >
                            <span className="font-bold text-amber-950">{variant.weight}</span>
                            <span className="text-orange-700 font-semibold">₹{variant.price}</span>
                            {variant.originalPrice && (
                              <span className="text-gray-400 line-through text-xs">₹{variant.originalPrice}</span>
                            )}
                            <button
                              type="button"
                              onClick={() => handleRemoveWeightVariant(idx)}
                              className="p-0.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors cursor-pointer"
                              title="Remove weight"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-500 italic">
                        No weight categories added yet. Add weights like 50g, 100g, 1kg above.
                      </p>
                    )}
                  </div>

                  <div className="flex justify-end space-x-3 pt-2">
                    {editingId && (
                      <button type="button" onClick={() => {setEditingId(null); setFormData({ name: '', description: '', price: '', originalPrice: '', image: '', bulletPoints: [], weightVariants: [], religion: 'hindu' }); setNewBulletPoint(''); setNewWeightVariant({ weight: '', price: '', originalPrice: '' });}} className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg">Cancel</button>
                    )}
                    <button type="submit" className="bg-amber-800 hover:bg-amber-900 text-white px-6 py-2 rounded-lg font-medium shadow flex items-center">
                      <Plus className="w-4 h-4 mr-2" />
                      {editingId ? 'Update Product' : 'Add Product'}
                    </button>
                  </div>
                </form>
              </div>

              {/* Product List */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="text-xl font-serif text-gray-900">Manage Products</h2>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'hindu', label: 'Hindu' },
                      { id: 'muslim', label: 'Muslim' },
                      { id: 'christian', label: 'Christian' }
                    ].map((tab) => {
                      const count = tab.id === 'all'
                        ? products.length
                        : products.filter((p) => matchesReligion(p, tab.id)).length;
                      const isActive = productReligionFilter === tab.id;
                      const tabActiveStyle = {
                        all: 'bg-gray-900 text-white border-gray-900',
                        hindu: 'bg-orange-600 text-white border-orange-600',
                        muslim: 'bg-emerald-700 text-white border-emerald-700',
                        christian: 'bg-sky-900 text-white border-sky-900'
                      };
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setProductReligionFilter(tab.id)}
                          className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                            isActive
                              ? tabActiveStyle[tab.id]
                              : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                          }`}
                        >
                          {tab.label} ({count})
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="divide-y divide-gray-100">
                  {products
                    .filter((product) => matchesReligion(product, productReligionFilter))
                    .map((product) => {
                      const badgeMeta = getReligionBadgeMeta(product.religion);
                      return (
                        <div key={product._id} className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                          <div className="flex items-center gap-4">
                            <img src={product.image} alt={product.name} className="w-16 h-16 rounded-lg object-cover bg-gray-100" />
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-medium text-gray-900">{product.name}</h3>
                                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${badgeMeta.badgeClass}`}>
                                  {badgeMeta.label}
                                </span>
                              </div>
                              <p className="text-sm text-gray-500 font-medium">₹{product.price} <span className="line-through text-gray-300 ml-2">₹{product.originalPrice}</span></p>
                              {Array.isArray(product.weightVariants) && product.weightVariants.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 mt-1.5">
                                  {product.weightVariants.map((v, idx) => (
                                    <span key={idx} className="text-[11px] bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-md font-medium">
                                      {v.weight}: ₹{v.price}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button onClick={() => handleEdit(product)} className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDelete(product._id)} className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  {products.filter((product) => matchesReligion(product, productReligionFilter)).length === 0 && (
                    <div className="p-6 text-center text-gray-500">
                      No products found for this category.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'prices' && (
            <div className="space-y-8 animate-in fade-in">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-serif text-gray-900 mb-6">{editingPriceId ? 'Edit Price' : 'Add New Price'}</h2>
                <form onSubmit={handleSubmitPrice} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Title (e.g. 1st Price, Bulk Tier)</label>
                      <input required type="text" value={priceData.title} onChange={e => setPriceData({...priceData, title: e.target.value})} className="w-full px-4 py-2 rounded-lg bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-amber-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Price Amount</label>
                      <input required type="text" value={priceData.amount} onChange={e => setPriceData({...priceData, amount: e.target.value})} className="w-full px-4 py-2 rounded-lg bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-amber-500" placeholder="e.g. ₹100 or 10% off" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
                    <textarea rows="2" value={priceData.description} onChange={e => setPriceData({...priceData, description: e.target.value})} className="w-full px-4 py-2 rounded-lg bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-amber-500"></textarea>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price Image (URL or Upload)</label>
                    <input type="text" placeholder="Paste image URL" value={priceData.image || ''} onChange={e => setPriceData({...priceData, image: e.target.value})} className="w-full mb-2 px-4 py-2 text-sm rounded-lg bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-amber-500" />
                    <input type="file" accept="image/*" onChange={handlePriceImageUpload} className="w-full px-4 py-2 rounded-lg bg-gray-50 border border-gray-200 focus:outline-none file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-amber-100 file:text-amber-700 hover:file:bg-amber-200" />
                    {uploading && <p className="text-xs text-amber-600 mt-1">Uploading image...</p>}
                    {priceData.image && !uploading && (
                      <div className="mt-2 h-16 w-16 relative">
                        <img src={priceData.image} alt="Preview" className="h-full w-full object-cover rounded-lg border border-gray-200" />
                      </div>
                    )}
                  </div>
                  <div className="flex justify-end space-x-3 pt-2">
                    {editingPriceId && (
                      <button type="button" onClick={() => {setEditingPriceId(null); setPriceData({ title: '', amount: '', description: '', image: '' })}} className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg">Cancel</button>
                    )}
                    <button type="submit" className="bg-amber-800 hover:bg-amber-900 text-white px-6 py-2 rounded-lg font-medium shadow flex items-center">
                      <Plus className="w-4 h-4 mr-2" />
                      {editingPriceId ? 'Update Price' : 'Add Price'}
                    </button>
                  </div>
                </form>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100">
                  <h2 className="text-xl font-serif text-gray-900">Manage Prices</h2>
                </div>
                <div className="divide-y divide-gray-100">
                  {prices.map(item => (
                    <div key={item._id} className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        {item.image && (
                          <img src={item.image} alt={item.title} className="w-16 h-16 rounded-lg object-cover bg-gray-100" />
                        )}
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium text-gray-900">{item.title}</h3>
                            <span className="bg-green-100 text-green-800 text-xs font-bold px-2 py-0.5 rounded">{item.amount}</span>
                          </div>
                          {item.description && <p className="text-sm text-gray-500 mt-1">{item.description}</p>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleEditPrice(item)} className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDeletePrice(item._id)} className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {prices.length === 0 && <div className="p-6 text-center text-gray-500">No prices found.</div>}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-in fade-in">
              <div className="px-6 py-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-serif text-gray-900">Recent Orders</h2>
                  <p className="text-xs text-gray-500 mt-0.5">Manage customer orders and update delivery status</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-amber-50 text-amber-900 border border-amber-200 font-semibold px-3 py-1 rounded-full">
                    Total: {orders.length} Orders
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-amber-900/5 text-amber-950 border-b border-gray-200 text-xs font-semibold uppercase tracking-wider whitespace-nowrap">
                      <th className="py-3.5 px-3 text-center">S.No</th>
                      <th className="py-3.5 px-3">Customer ID</th>
                      <th className="py-3.5 px-3 min-w-[130px]">Date &amp; Time</th>
                      <th className="py-3.5 px-3">Name</th>
                      <th className="py-3.5 px-3">Email</th>
                      <th className="py-3.5 px-3">Number</th>
                      <th className="py-3.5 px-3 min-w-[200px]">Address</th>
                      <th className="py-3.5 px-3 min-w-[150px]">Order Item</th>
                      <th className="py-3.5 px-3 text-center">Quantity</th>
                      <th className="py-3.5 px-3 font-bold text-amber-950">Amount</th>
                      <th className="py-3.5 px-3 min-w-[130px]">Order Status</th>
                      <th className="py-3.5 px-3 min-w-[140px]">Coupon Code</th>
                      <th className="py-3.5 px-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {orders.map((order, index) => {
                      const customerId = getCustomerId(order);
                      const coupon = getCouponCode(order);
                      const totalQty = order.items?.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0) || 0;
                      const orderDate = order.createdAt ? new Date(order.createdAt) : null;

                      return (
                        <tr key={order._id || index} className="hover:bg-amber-50/20 transition-colors">
                          <td className="py-3.5 px-3 text-center font-medium text-gray-500">
                            {index + 1}
                          </td>
                          <td className="py-3.5 px-3 whitespace-nowrap">
                            <span className="font-mono text-xs font-bold text-amber-900 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200 shadow-xs">
                              {customerId}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 whitespace-nowrap text-xs text-gray-600">
                            {orderDate ? (
                              <div className="space-y-0.5">
                                <div className="flex items-center font-medium text-gray-800">
                                  <Calendar className="w-3.5 h-3.5 mr-1 text-amber-700/70" />
                                  {orderDate.toLocaleDateString('en-IN', {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric'
                                  })}
                                </div>
                                <div className="flex items-center text-[11px] text-gray-500">
                                  <Clock className="w-3 h-3 mr-1 text-gray-400" />
                                  {orderDate.toLocaleTimeString('en-IN', {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </div>
                              </div>
                            ) : (
                              <span className="text-gray-400">N/A</span>
                            )}
                          </td>
                          <td className="py-3.5 px-3 font-semibold text-gray-900 whitespace-nowrap">
                            {order.customer?.name || 'N/A'}
                          </td>
                          <td className="py-3.5 px-3 text-gray-600 whitespace-nowrap">
                            {order.customer?.email || 'N/A'}
                          </td>
                          <td className="py-3.5 px-3 font-mono text-gray-700 whitespace-nowrap">
                            {order.customer?.phone || 'N/A'}
                          </td>
                          <td className="py-3.5 px-3 text-xs text-gray-600 min-w-[200px] max-w-[260px]">
                            <p className="truncate font-medium text-gray-800" title={order.customer?.address}>
                              {order.customer?.address || 'N/A'}
                            </p>
                            <p className="text-gray-400 text-[11px] truncate">
                              {order.customer?.landmark ? order.customer.landmark + ', ' : ''}
                              {order.customer?.pincode ? `PIN: ${order.customer.pincode}` : ''}
                            </p>
                          </td>
                          <td className="py-3.5 px-3 text-xs text-gray-800 min-w-[150px]">
                            <div className="space-y-0.5">
                              {order.items && order.items.length > 0 ? (
                                order.items.map((item, i) => (
                                  <div key={i} className="truncate max-w-[180px]" title={item.name}>
                                    • {item.name}
                                  </div>
                                ))
                              ) : (
                                <span className="text-gray-400">No items</span>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-3 text-center whitespace-nowrap">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
                              {totalQty}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 font-bold text-amber-950 whitespace-nowrap">
                            <div>₹{order.totalAmount}</div>
                            {Number(order.deliveryCharge) > 0 && (
                              <div className="text-[11px] font-normal text-gray-500">
                                Product ₹{order.subtotal ?? (Number(order.totalAmount) - Number(order.deliveryCharge))} + Delivery ₹{order.deliveryCharge}
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-3 whitespace-nowrap">
                            <select
                              value={['Pending', 'Packing', 'Shipping', 'Delivered'].includes(order.status) ? order.status : 'Pending'}
                              onChange={(e) => handleStatusChange(order._id, e.target.value)}
                              className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg border outline-none cursor-pointer transition-colors shadow-xs ${
                                order.status === 'Delivered'
                                  ? 'bg-green-50 text-green-700 border-green-300'
                                  : order.status === 'Shipping'
                                  ? 'bg-blue-50 text-blue-700 border-blue-300'
                                  : order.status === 'Packing'
                                  ? 'bg-purple-50 text-purple-700 border-purple-300'
                                  : 'bg-amber-50 text-amber-700 border-amber-300'
                              }`}
                            >
                              <option value="Pending">Pending</option>
                              <option value="Packing">Packing</option>
                              <option value="Shipping">Shipping</option>
                              <option value="Delivered">Delivered</option>
                            </select>
                          </td>
                          <td className="py-3.5 px-3 whitespace-nowrap">
                            <div className="flex items-center space-x-1.5">
                              <code className="px-2 py-1 bg-amber-50 text-amber-900 border border-amber-200 rounded text-xs font-mono font-bold tracking-wide">
                                {coupon}
                              </code>
                              <button
                                onClick={() => copyCoupon(coupon, order._id)}
                                title="Copy Coupon Code"
                                className="p-1 text-gray-400 hover:text-amber-800 hover:bg-amber-100/60 rounded transition-colors"
                              >
                                {copiedCouponId === order._id ? (
                                  <Check className="w-3.5 h-3.5 text-green-600" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </td>
                          <td className="py-3.5 px-3 text-center whitespace-nowrap">
                            <button
                              onClick={() => handleDeleteOrder(order._id)}
                              title="Delete Order"
                              className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {orders.length === 0 && (
                      <tr>
                        <td colSpan="13" className="py-8 text-center text-gray-500">
                          No orders yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'participate' && (
            <div className="space-y-8 animate-in fade-in">
              <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex flex-wrap items-center justify-between pb-6 mb-6 border-b border-gray-100 gap-4">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="p-2 bg-amber-100 text-amber-900 rounded-lg">
                        <Sparkles className="w-5 h-5 text-amber-800" />
                      </span>
                      <h2 className="text-xl sm:text-2xl font-serif text-gray-900 font-bold">
                        Participate Product Control
                      </h2>
                    </div>
                    <p className="text-gray-500 text-xs sm:text-sm mt-1">
                      Configure the product displayed in the Terms & Conditions contest participation container.
                    </p>
                  </div>
                  {participateSaved && (
                    <span className="inline-flex items-center text-xs font-semibold bg-green-100 text-green-800 px-3 py-1.5 rounded-full">
                      <Check className="w-3.5 h-3.5 mr-1" />
                      Live on Website!
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  {/* Form Column */}
                  <form onSubmit={handleParticipateSubmit} className="lg:col-span-7 space-y-5">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1.5">
                        Product Name *
                      </label>
                      <input
                        required
                        type="text"
                        value={participateData.name}
                        onChange={(e) => setParticipateData({ ...participateData, name: e.target.value })}
                        placeholder="e.g. Vedha Festival Special Pooja Camphor Combo Pack"
                        className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1.5">
                          Contest Offer Price (₹) *
                        </label>
                        <input
                          required
                          type="number"
                          value={participateData.price}
                          onChange={(e) => setParticipateData({ ...participateData, price: e.target.value })}
                          placeholder="150"
                          className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1.5">
                          Original Price (₹) (Optional)
                        </label>
                        <input
                          type="number"
                          value={participateData.originalPrice}
                          onChange={(e) => setParticipateData({ ...participateData, originalPrice: e.target.value })}
                          placeholder="250"
                          className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1.5">
                        Product Description *
                      </label>
                      <textarea
                        required
                        rows="3"
                        value={participateData.description}
                        onChange={(e) => setParticipateData({ ...participateData, description: e.target.value })}
                        placeholder="100% Pure, soot-free aromatic Bhimseni & round camphor tablets with 1 Official Contest Entry Ticket."
                        className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                      ></textarea>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1.5">
                        Product Image (URL or Upload File) *
                      </label>
                      <input
                        type="text"
                        placeholder="Paste image URL (e.g. https://...)"
                        value={participateData.image}
                        onChange={(e) => setParticipateData({ ...participateData, image: e.target.value })}
                        className="w-full mb-2 px-4 py-2 text-sm rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleParticipateImageUpload}
                        className="w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-amber-100 file:text-amber-800 hover:file:bg-amber-200"
                      />
                      {participateUploading && (
                        <p className="text-xs text-amber-600 mt-1 flex items-center">
                          <span className="w-3 h-3 border-2 border-amber-600 border-t-transparent rounded-full animate-spin mr-1.5"></span>
                          Uploading image...
                        </p>
                      )}
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        className="w-full bg-amber-800 hover:bg-amber-900 text-white py-3.5 px-6 rounded-xl font-medium shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer"
                      >
                        <Check className="w-5 h-5" />
                        <span>Save & Publish Participate Product</span>
                      </button>
                    </div>
                  </form>

                  {/* Live Preview Column */}
                  <div className="lg:col-span-5 bg-amber-50/50 rounded-2xl p-6 border border-amber-200/70">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-900">
                        User Side Live Preview
                      </span>
                      <span className="text-[10px] bg-green-100 text-green-800 font-semibold px-2 py-0.5 rounded-full">
                        Real-time
                      </span>
                    </div>

                    <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200 overflow-hidden">
                      <div className="aspect-square rounded-xl bg-gray-100 overflow-hidden relative mb-3 border border-gray-100">
                        {participateData.image ? (
                          <img
                            src={participateData.image}
                            alt={participateData.name || 'Preview'}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 p-4 text-center">
                            <Sparkles className="w-10 h-10 text-amber-300 mb-2" />
                            <span className="text-xs">Product Image Preview</span>
                          </div>
                        )}
                        {participateData.originalPrice && participateData.price && (
                          <span className="absolute top-2.5 right-2.5 bg-amber-800 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
                            {Math.round(((participateData.originalPrice - participateData.price) / participateData.originalPrice) * 100)}% OFF
                          </span>
                        )}
                      </div>

                      <h3 className="font-serif font-bold text-gray-900 text-base mb-1">
                        {participateData.name || 'Product Name Preview'}
                      </h3>
                      <p className="text-xs text-gray-500 mb-3 line-clamp-2">
                        {participateData.description || 'Description of the contest entry camphor pack...'}
                      </p>

                      <div className="bg-amber-50/60 p-3 rounded-xl border border-amber-100 mb-3 flex items-baseline space-x-2">
                        <span className="text-2xl font-serif font-bold text-amber-950">
                          ₹{participateData.price || '0'}
                        </span>
                        {participateData.originalPrice && (
                          <span className="text-xs text-gray-400 line-through">
                            ₹{participateData.originalPrice}
                          </span>
                        )}
                        <span className="text-[10px] text-green-700 font-semibold bg-green-50 px-1.5 py-0.5 rounded">
                          Contest Price
                        </span>
                      </div>

                      <div className="w-full bg-amber-800 text-white text-xs font-semibold py-2.5 rounded-xl text-center shadow-xs">
                        Order Now & Pay ₹{participateData.price || '0'} with Razorpay
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'gifts' && (
            <div className="space-y-6 animate-in fade-in">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-serif text-gray-900 mb-2">Manage Gift Dropdown & Showcase</h2>
                <p className="text-sm text-gray-500 mb-6">
                  Add gifts with an image, name, and optional price. Active gifts appear in the Gift Claim dropdown and showcase below the form.
                </p>

                <form onSubmit={handleAddGift} className="space-y-4 mb-6 bg-gray-50/60 p-4 rounded-2xl border border-gray-100">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={newGiftName}
                      onChange={(e) => {
                        setNewGiftName(e.target.value);
                        if (giftError) setGiftError('');
                      }}
                      placeholder="Gift name (e.g., Saree, Mobile Phone)"
                      className="px-4 py-2.5 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-amber-500 outline-none text-sm"
                    />
                    <input
                      type="number"
                      min="0"
                      value={newGiftPrice}
                      onChange={(e) => setNewGiftPrice(e.target.value)}
                      placeholder="Price ₹ (optional)"
                      className="px-4 py-2.5 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-amber-500 outline-none text-sm"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <label className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl border border-dashed border-amber-300 bg-amber-50/60 text-amber-800 text-sm font-medium cursor-pointer hover:bg-amber-100/70 transition">
                      <Upload className="w-4 h-4" />
                      <span>{giftUploading ? 'Uploading to Cloudinary...' : 'Upload Gift Image'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleGiftImageUpload}
                        className="hidden"
                        disabled={giftUploading}
                      />
                    </label>
                    {newGiftImage && (
                      <div className="flex items-center space-x-2">
                        <img src={newGiftImage} alt="Gift preview" className="w-12 h-12 rounded-xl object-cover border border-gray-200" />
                        <button
                          type="button"
                          onClick={() => setNewGiftImage('')}
                          className="text-xs text-red-600 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                    <button
                      type="submit"
                      disabled={giftUploading}
                      className="sm:ml-auto inline-flex items-center justify-center space-x-2 px-5 py-2.5 bg-amber-600 text-white rounded-xl font-semibold hover:bg-amber-700 transition text-sm disabled:opacity-50"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Gift</span>
                    </button>
                  </div>
                </form>

                {giftError && (
                  <p className="text-sm text-red-600 mb-4">{giftError}</p>
                )}

                {giftOptions.length === 0 ? (
                  <p className="text-sm text-gray-500 py-6 text-center bg-gray-50 rounded-xl">
                    No gift options added yet. Add your first gift above.
                  </p>
                ) : (
                  <div className="divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden">
                    {giftOptions.map((gift) => (
                      <div key={gift._id} className="flex items-center justify-between p-4 bg-white hover:bg-gray-50/60 gap-3">
                        <div className="flex items-center space-x-3">
                          {gift.image ? (
                            <img src={gift.image} alt={gift.name} className="w-12 h-12 rounded-xl object-cover border border-gray-200 shrink-0" />
                          ) : (
                            <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center shrink-0">
                              <Gift className={`w-5 h-5 ${gift.isActive ? 'text-amber-600' : 'text-gray-400'}`} />
                            </div>
                          )}
                          <div>
                            <div className="flex items-center space-x-2 flex-wrap">
                              <span className={`font-medium text-sm ${gift.isActive ? 'text-gray-900' : 'text-gray-400 line-through'}`}>
                                {gift.name}
                              </span>
                              {gift.price !== undefined && gift.price !== null && (
                                <span className="text-xs font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md">
                                  ₹{gift.price}
                                </span>
                              )}
                              <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${gift.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                                {gift.isActive ? 'Active' : 'Hidden'}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            type="button"
                            onClick={() => handleToggleGift(gift)}
                            className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-700 hover:bg-gray-100 transition"
                          >
                            {gift.isActive ? 'Hide' : 'Show'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteGift(gift._id)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                            title="Delete Gift"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'claims' && (
            <div className="space-y-6 animate-in fade-in">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-serif text-gray-900">Customer Gift Claims</h2>
                    <p className="text-sm text-gray-500">
                      Submitted claims verified against customer Order ID and Coupon Code.
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-amber-800 bg-amber-50 px-3 py-1 rounded-full">
                    Total: {giftClaims.length}
                  </span>
                </div>

                {giftClaims.length === 0 ? (
                  <p className="text-sm text-gray-500 py-8 text-center bg-gray-50 rounded-xl">
                    No gift claims submitted yet.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {giftClaims.map((claim) => (
                      <div key={claim._id} className="border border-gray-100 rounded-2xl p-4 sm:p-5 bg-gray-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1.5">
                          <div className="flex items-center space-x-2 flex-wrap">
                            <span className="font-semibold text-gray-900">{claim.name}</span>
                            <span className="text-sm text-gray-600">• {claim.phone}</span>
                          </div>
                          <div className="flex flex-wrap gap-2 text-xs">
                            <span className="bg-amber-100 text-amber-900 font-semibold px-2.5 py-1 rounded-lg">
                              Gift: {claim.gift}
                            </span>
                            <span className="bg-white border border-gray-200 text-gray-700 font-mono px-2.5 py-1 rounded-lg">
                              Coupon: {claim.couponCode}
                            </span>
                            <span className="bg-white border border-gray-200 text-gray-700 font-mono px-2.5 py-1 rounded-lg">
                              Order ID: {claim.orderId}
                            </span>
                          </div>
                          <p className="text-xs text-gray-400">
                            Submitted: {new Date(claim.createdAt).toLocaleString('en-IN')}
                          </p>
                        </div>

                        <div className="flex items-center space-x-2">
                          <select
                            value={claim.status}
                            onChange={(e) => handleClaimStatusChange(claim._id, e.target.value)}
                            className={`text-xs font-semibold px-3 py-2 rounded-xl border outline-none ${
                              claim.status === 'Delivered'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : claim.status === 'Approved'
                                ? 'bg-blue-50 text-blue-700 border-blue-200'
                                : claim.status === 'Rejected'
                                ? 'bg-red-50 text-red-700 border-red-200'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Approved">Approved</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'announcements' && (
            <div className="space-y-6 animate-in fade-in">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-serif text-gray-900 mb-2">
                  {editingAnnouncementId ? 'Edit Announcement' : 'Create Offer / Announcement'}
                </h2>
                <p className="text-sm text-gray-500 mb-6">
                  Active announcements pop up in a centered modal 3 seconds after a customer enters the site. You can add multiple announcements with Cloudinary images.
                </p>

                <form onSubmit={handleSaveAnnouncement} className="space-y-4 mb-6 bg-gray-50/60 p-4 rounded-2xl border border-gray-100">
                  <input
                    type="text"
                    required
                    value={announcementForm.title}
                    onChange={(e) => setAnnouncementForm((prev) => ({ ...prev, title: e.target.value }))}
                    placeholder="Announcement title (e.g., Festival Special Offer!)"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-amber-500 outline-none text-sm"
                  />
                  <textarea
                    required
                    rows={3}
                    value={announcementForm.message}
                    onChange={(e) => setAnnouncementForm((prev) => ({ ...prev, message: e.target.value }))}
                    placeholder="Write your announcement or offer details..."
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-amber-500 outline-none text-sm"
                  />

                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <label className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl border border-dashed border-amber-300 bg-amber-50/60 text-amber-800 text-sm font-medium cursor-pointer hover:bg-amber-100/70 transition">
                      <Upload className="w-4 h-4" />
                      <span>{announcementUploading ? 'Uploading to Cloudinary...' : 'Upload Announcement Image'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAnnouncementImageUpload}
                        className="hidden"
                        disabled={announcementUploading}
                      />
                    </label>
                    {announcementForm.image && (
                      <div className="flex items-center space-x-2">
                        <img src={announcementForm.image} alt="Announcement preview" className="w-14 h-14 rounded-xl object-cover border border-gray-200" />
                        <button
                          type="button"
                          onClick={() => setAnnouncementForm((prev) => ({ ...prev, image: '' }))}
                          className="text-xs text-red-600 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                    <label className="inline-flex items-center space-x-2 text-sm text-gray-700 sm:ml-4">
                      <input
                        type="checkbox"
                        checked={announcementForm.isActive}
                        onChange={(e) => setAnnouncementForm((prev) => ({ ...prev, isActive: e.target.checked }))}
                        className="rounded text-amber-600 focus:ring-amber-500"
                      />
                      <span>Active (visible to users)</span>
                    </label>
                  </div>

                  {announcementError && (
                    <p className="text-sm text-red-600">{announcementError}</p>
                  )}

                  <div className="flex items-center gap-3">
                    <button
                      type="submit"
                      disabled={announcementUploading}
                      className="inline-flex items-center space-x-2 px-5 py-2.5 bg-amber-600 text-white rounded-xl font-semibold hover:bg-amber-700 transition text-sm disabled:opacity-50"
                    >
                      <Megaphone className="w-4 h-4" />
                      <span>{editingAnnouncementId ? 'Update Announcement' : 'Publish Announcement'}</span>
                    </button>
                    {editingAnnouncementId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAnnouncementId(null);
                          setAnnouncementForm({ title: '', message: '', image: '', isActive: true });
                        }}
                        className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-100"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                </form>

                {announcements.length === 0 ? (
                  <p className="text-sm text-gray-500 py-8 text-center bg-gray-50 rounded-xl">
                    No announcements created yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {announcements.map((item) => (
                      <div key={item._id} className="border border-gray-100 rounded-2xl p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start space-x-3">
                          {item.image && (
                            <img src={item.image} alt={item.title} className="w-16 h-16 rounded-xl object-cover border border-gray-200 shrink-0" />
                          )}
                          <div>
                            <div className="flex items-center space-x-2 flex-wrap">
                              <h3 className="font-semibold text-gray-900 text-sm">{item.title}</h3>
                              <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${item.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                                {item.isActive ? 'Active' : 'Hidden'}
                              </span>
                            </div>
                            <p className="text-xs text-gray-600 mt-1 whitespace-pre-line">{item.message}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggleAnnouncement(item)}
                            className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-700 hover:bg-gray-100"
                          >
                            {item.isActive ? 'Hide' : 'Show'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEditAnnouncement(item)}
                            className="p-2 text-amber-700 hover:bg-amber-50 rounded-lg"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAnnouncement(item._id)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'delivery' && (
            <div className="space-y-6 animate-in fade-in">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 max-w-xl">
                <h2 className="text-xl font-serif text-gray-900 mb-2">Delivery Charge Settings</h2>
                <p className="text-sm text-gray-500 mb-6">
                  Set the delivery charge added to customer orders. Set to <span className="font-semibold">0</span> for Free Delivery.
                </p>
                <form onSubmit={handleSaveDeliveryCharge} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Delivery Charge (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={deliveryChargeInput}
                      onChange={(e) => setDeliveryChargeInput(e.target.value)}
                      placeholder="e.g., 40 or 0 for Free"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-sm"
                    />
                  </div>
                  <div className="flex items-center space-x-3">
                    <button
                      type="submit"
                      className="inline-flex items-center space-x-2 px-5 py-2.5 bg-amber-600 text-white rounded-xl font-semibold hover:bg-amber-700 transition text-sm"
                    >
                      <Truck className="w-4 h-4" />
                      <span>Save Delivery Charge</span>
                    </button>
                    {deliverySaved && (
                      <span className="text-sm font-medium text-emerald-600 flex items-center space-x-1">
                        <CheckCircle className="w-4 h-4" />
                        <span>Saved!</span>
                      </span>
                    )}
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
