import { useState, useEffect } from 'react';
import axios from 'axios';
import { X, Megaphone } from 'lucide-react';
import { API_BASE_URL } from '../utils/api';

const AnnouncementModal = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    let timerId = null;
    let cancelled = false;

    const loadAnnouncements = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/announcements`);
        const active = Array.isArray(res.data) ? res.data : [];
        if (cancelled || active.length === 0) return;

        const signature = active.map((a) => a._id).join(',');
        if (sessionStorage.getItem('dismissed_announcements') === signature) {
          return;
        }

        setAnnouncements(active);
        timerId = setTimeout(() => {
          if (!cancelled) setIsOpen(true);
        }, 3000);
      } catch (err) {
        console.error('Failed to fetch announcements:', err);
      }
    };

    loadAnnouncements();
    return () => {
      cancelled = true;
      if (timerId) clearTimeout(timerId);
    };
  }, []);

  const handleClose = () => {
    const signature = announcements.map((a) => a._id).join(',');
    if (signature) {
      sessionStorage.setItem('dismissed_announcements', signature);
    }
    setIsOpen(false);
  };

  if (!isOpen || announcements.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-amber-100 overflow-hidden">
        <div className="bg-gradient-to-r from-amber-600 to-orange-600 px-6 py-4 flex items-center justify-between text-white">
          <div className="flex items-center space-x-2.5">
            <Megaphone className="w-5 h-5" />
            <h3 className="text-lg font-serif font-bold">
              {announcements.length > 1 ? 'Latest Offers & Announcements' : 'Special Announcement'}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close announcement"
            className="p-1.5 rounded-full hover:bg-white/20 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 max-h-[70vh] overflow-y-auto space-y-4">
          {announcements.map((item) => (
            <div
              key={item._id}
              className="rounded-2xl border border-amber-100 bg-amber-50/40 overflow-hidden"
            >
              {item.image && (
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full max-h-56 object-cover bg-white"
                />
              )}
              <div className="p-4">
                <h4 className="font-serif font-bold text-gray-900 text-base">
                  {item.title}
                </h4>
                <p className="text-sm text-gray-600 mt-1 whitespace-pre-line leading-relaxed">
                  {item.message}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="px-6 py-3.5 bg-gray-50 border-t border-gray-100 flex justify-end">
          <button
            type="button"
            onClick={handleClose}
            className="px-5 py-2 rounded-xl bg-amber-600 text-white text-sm font-semibold hover:bg-amber-700 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default AnnouncementModal;
