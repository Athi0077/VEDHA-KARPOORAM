import { Link } from 'react-router-dom';
import { ShieldCheck, Truck } from 'lucide-react';
import { useReligion } from '../context/ReligionContext';
import { RELIGIONS } from '../utils/religionConfig';

const ReligionSwitcherBar = () => {
  const { activeReligion, setActiveReligion, theme } = useReligion();

  return (
    <div
      className="w-full text-white shadow-xs transition-all duration-300"
      style={{ background: theme.barGradient }}
      role="region"
      aria-label="Choose devotional collection"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 flex flex-col lg:flex-row items-center justify-between gap-2">
        {/* 3-Tab Religion Switcher Pill Bar */}
        <div
          className="w-full sm:w-auto inline-flex items-center justify-between sm:justify-start bg-black/20 backdrop-blur-xs border border-white/20 rounded-full p-1 gap-1"
          role="tablist"
          aria-label="Religion store switcher"
        >
          {RELIGIONS.map((item) => {
            const Icon = item.icon;
            const isActive = activeReligion === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveReligion(item.id)}
                className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold tracking-wide transition-all duration-250 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? theme.activePillClass
                    : 'text-white/85 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Desktop Trust Strip (Right Side) */}
        <div className="hidden lg:flex items-center space-x-3 text-xs font-semibold text-white/90">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-white/85" />
            {theme.trustRight[0]}
          </span>
          <span className="text-white/45">•</span>
          <span className="flex items-center gap-1">
            <Truck className="w-3.5 h-3.5 text-white/85" />
            {theme.trustRight[1]}
          </span>
          <span className="text-white/45">•</span>
          <Link
            to="/custom-order"
            className="text-white hover:text-white/90 underline decoration-white/60 hover:decoration-white transition-colors"
          >
            {theme.trustLinkText}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ReligionSwitcherBar;
