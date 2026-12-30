import { createElement } from 'react';
import {
  Flame,
  MoonStar,
  ShieldCheck,
  Sparkles,
  Award,
  Truck,
  Heart,
  Droplets,
  BookOpen,
  Gift,
  Star,
  Package
} from 'lucide-react';

// Clean Latin Cross icon matching Lucide stroke style (avoids medical '+' cross)
export const ChristianCrossIcon = ({ className = 'w-4 h-4', ...props }) =>
  createElement(
    'svg',
    {
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 2,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      className,
      'aria-hidden': 'true',
      ...props
    },
    createElement('line', { x1: 12, y1: 3, x2: 12, y2: 21 }),
    createElement('line', { x1: 6.5, y1: 8.5, x2: 17.5, y2: 8.5 })
  );

export const RELIGIONS = [
  { id: 'hindu', label: 'Hindu', shortLabel: 'Hindu', icon: Flame },
  { id: 'muslim', label: 'Muslim', shortLabel: 'Muslim', icon: MoonStar },
  { id: 'christian', label: 'Christian', shortLabel: 'Christian', icon: ChristianCrossIcon }
];

export const ADMIN_RELIGION_OPTIONS = [
  { id: 'hindu', label: 'Hindu', badgeClass: 'bg-orange-100 text-orange-800 border-orange-300' },
  { id: 'muslim', label: 'Muslim', badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
  { id: 'christian', label: 'Christian', badgeClass: 'bg-sky-100 text-sky-900 border-sky-300' },
  { id: 'all', label: 'All (All 3 Stores)', badgeClass: 'bg-purple-100 text-purple-800 border-purple-300' }
];

export const normalizeProductReligion = (religion) => {
  const val = String(religion || '').trim().toLowerCase();
  if (val === 'muslim' || val === 'christian' || val === 'all' || val === 'hindu') {
    return val;
  }
  return 'hindu';
};

export const matchesReligion = (product, activeReligion) => {
  const productReligion = normalizeProductReligion(product?.religion);
  if (activeReligion === 'all') return true;
  return productReligion === 'all' || productReligion === activeReligion;
};

export const getReligionBadgeMeta = (religion) => {
  const normalized = normalizeProductReligion(religion);
  return ADMIN_RELIGION_OPTIONS.find((item) => item.id === normalized) || ADMIN_RELIGION_OPTIONS[0];
};

export const RELIGION_CONFIG = {
  hindu: {
    id: 'hindu',
    label: 'Hindu',
    collectionName: 'Hindu Pooja Collection',
    announcementText: 'A little light. A little joy.',
    announcementLinkText: 'Explore our celebration offer',
    barGradient: 'linear-gradient(90deg, #882400 0%, #c2410c 50%, #9a3412 100%)',
    activePillClass: 'bg-gradient-to-r from-[#ff6201] to-[#ea5500] text-white shadow-sm',
    footerOverlay: 'linear-gradient(rgba(107, 47, 0, 0.78), rgba(107, 47, 0, 0.78))',
    trustText: 'Traditional Temple-Grade Purity • 100% Authentic Devotional Essentials',
    trustRight: ['Sanctified & Natural', 'Fast Delivery Across India'],
    trustLinkText: 'Custom Pooja Packs Available',
    heroBadge: 'Sacred Devotional Mart • Tamil Nadu Tradition',
    heroTitleLine1: 'Bringing Divine Purity',
    heroTitleLine2: 'to Every Prayer',
    heroSubtitle:
      'Discover premium-quality devotional and pooja essentials crafted with purity, tradition, and trust for your daily worship and festive rituals.',
    heroPrimaryCta: 'Explore Products',
    heroBg: 'bg-gradient-to-b from-[#FFF7ED] via-[#FFFDF7] to-[#FAF5EC]',
    pageBg: 'bg-[#FFFDF7]',
    sectionBg: 'bg-[#FFFDF7]',
    comboBg: 'bg-gradient-to-r from-[#FFF2DE] via-[#FFEAD0] to-[#FFF6E9]',
    heroChips: ['Kungumam', 'Manjal', 'Thiruneeru', 'Sandhanam', 'Sambrani', 'Camphor', 'Pooja Combo Packs'],
    heroStats: [
      { value: '100%', label: 'Sacred Purity' },
      { value: 'Soot-Free', label: 'Aarti Flame' },
      { value: '7+ Sacred', label: 'Daily Essentials' }
    ],
    categoriesTitle: 'Shop by Sacred Category',
    categoriesSubtitle: 'Carefully curated traditional temple-grade products tailored for daily poojas, abhishekams, and festive occasions.',
    productsTitle: 'Our Sacred Products',
    productsSubtitle: 'Pure, unadulterated devotional offerings crafted with ancestral wisdom for your home temple.',
    emptyTitle: 'No products found',
    emptySubtitle: 'Try resetting your filter or explore our complete collection.',
    offersBadge: 'Grand Festive Celebration Deals',
    offersTitle: 'Celebration Offers',
    offersSubtitle: 'Discover our exclusive collection of pure, fragrant pooja and camphor essentials at celebration prices.',
    offersSearchPlaceholder: 'Search festive offers & pooja products...',
    comboBadge: 'Special Combo Pack Offer',
    comboTitle: 'All-in-One Pooja Essentials Kit',
    comboSubtitle:
      'Perform daily pooja and festive rituals with complete divine peace of mind. Our sanctified All-in-One Combo includes all seven vital devotional offerings gathered in ideal quantities.',
    comboItems: [
      { title: 'Pure Camphor', detail: 'Soot-free flame' },
      { title: 'Vedha Kungumam', detail: 'Temple red' },
      { title: 'Special Manjal', detail: 'Bright turmeric' },
      { title: 'Thiruneeru', detail: 'Holy vibhuti' },
      { title: 'Pure Sandhanam', detail: 'Cooling chandan' },
      { title: 'Benzoin Sambrani', detail: 'Aromatic dhoop' }
    ],
    comboCaption: '7 Sacred Offerings • Handy 50g Travel & Home Packs',
    promiseBadge: 'Sacred Heritage & Purity',
    promiseSubtitle:
      'At Vedha Devotional Mart, we believe every prayer deserves purity. We bring together essential devotional products that make your daily worship and special occasions more meaningful.',
    whySubtitle:
      'We uphold sacred traditions by delivering untouched devotional purity straight from trusted artisanal sources.',
    ctaTag: 'Special Occasions & Temple Pooja',
    ctaTitle: 'Need Custom Packs or Bulk Devotional Products?',
    ctaSubtitle:
      'Build your personalized pooja bundle with custom quantities of camphor, kumkum, turmeric, vibhuti, and sambrani.',
    categories: [
      {
        id: 'kungumam',
        name: 'Kungumam',
        subtitle: 'Sacred Crimson Kumkum',
        tamil: 'குங்குமம்',
        image: 'https://res.cloudinary.com/xspbkqr1/image/upload/v1794624565/karupram_products/tvllzq0y8l8qbywpkggq.png',
        filterKey: 'Kungumam',
        accent: 'from-rose-500/15 to-red-500/5',
        border: 'hover:border-rose-300',
        pill: 'bg-rose-50 text-rose-800'
      },
      {
        id: 'manjal',
        name: 'Manjal (Turmeric)',
        subtitle: 'Auspicious Pure Haldi',
        tamil: 'மஞ்சள்',
        image: 'https://res.cloudinary.com/xspbkqr1/image/upload/v1794624650/karupram_products/tbftsyi6dzxot9sgyvbp.png',
        filterKey: 'Manjal',
        accent: 'from-amber-500/15 to-yellow-500/5',
        border: 'hover:border-amber-300',
        pill: 'bg-amber-50 text-amber-800'
      },
      {
        id: 'thiruneeru',
        name: 'Thiruneeru (Vibhuti)',
        subtitle: 'Sacred Holy Ash',
        tamil: 'திருநீறு',
        image: 'https://res.cloudinary.com/xspbkqr1/image/upload/v1794624682/karupram_products/darax0j7ndgks7i1k3hv.png',
        filterKey: 'Thiruneeru',
        accent: 'from-slate-500/15 to-gray-500/5',
        border: 'hover:border-slate-300',
        pill: 'bg-slate-50 text-slate-800'
      },
      {
        id: 'sandhanam',
        name: 'Sandhanam (Sandalwood)',
        subtitle: 'Cooling Pure Chandan',
        tamil: 'சந்தனம்',
        image: 'https://res.cloudinary.com/xspbkqr1/image/upload/v1794624766/karupram_products/qypiz5vcrhgygjhbl1r7.png',
        filterKey: 'Sandhanam',
        accent: 'from-orange-500/15 to-amber-500/5',
        border: 'hover:border-orange-300',
        pill: 'bg-orange-50 text-orange-800'
      },
      {
        id: 'sambrani',
        name: 'Sambrani',
        subtitle: 'Aromatic Pure Dhoop',
        tamil: 'சாம்பிராணி',
        image: 'https://res.cloudinary.com/xspbkqr1/image/upload/v1794624730/karupram_products/j5gz1d0twpiviou9nv8o.png',
        filterKey: 'Sambrani',
        accent: 'from-amber-600/15 to-stone-500/5',
        border: 'hover:border-amber-400',
        pill: 'bg-amber-100/70 text-amber-900'
      },
      {
        id: 'camphor',
        name: 'Camphor (Karpuram)',
        subtitle: 'Soot-Free Aarti Light',
        tamil: 'கற்பூரம்',
        image: 'https://res.cloudinary.com/xspbkqr1/image/upload/v1794279042/karupram_products/ft3cd9y0k54h3axpiokr.jpg',
        filterKey: 'Camphor',
        accent: 'from-orange-500/20 to-amber-500/10',
        border: 'hover:border-orange-400',
        pill: 'bg-orange-100 text-orange-900'
      },
      {
        id: 'combo-packs',
        name: 'Pooja Combo Packs',
        subtitle: '7 Sacred Items in One',
        tamil: 'பூஜை காம்போ',
        image: 'https://res.cloudinary.com/xspbkqr1/image/upload/v1794624518/karupram_products/mlrpuurmrxusfkkbfbp7.png',
        filterKey: 'Combo Packs',
        accent: 'from-yellow-500/20 to-orange-500/10',
        border: 'hover:border-yellow-400',
        pill: 'bg-yellow-100 text-yellow-900'
      },
      {
        id: 'all-in-one',
        name: 'All-in-One Pooja Products',
        subtitle: 'Complete Ritual Kits',
        tamil: 'அனைத்தும் ஒன்று',
        image: 'https://res.cloudinary.com/xspbkqr1/image/upload/v1794624518/karupram_products/mlrpuurmrxusfkkbfbp7.png',
        filterKey: 'All-in-One',
        accent: 'from-amber-600/20 to-yellow-600/10',
        border: 'hover:border-amber-500',
        pill: 'bg-amber-100 text-amber-950'
      }
    ],
    pillars: [
      {
        id: 'vedic',
        title: 'Vedic Authenticity',
        tamil: 'வேத நெறிமுறை',
        tag: 'Sacred Tradition',
        icon: Flame,
        iconBg: 'bg-orange-100 text-orange-700',
        description: 'Formulated according to time-tested traditional recipes respecting temple sanctum rites and ancestral wisdom.',
        highlight: '100% Agamic Principles'
      },
      {
        id: 'purity',
        title: 'Zero Adulteration',
        tamil: 'கலப்படமற்ற தூய்மை',
        tag: '100% Pure',
        icon: ShieldCheck,
        iconBg: 'bg-emerald-100 text-emerald-800',
        description: 'Free from synthetic fillers, harmful chemicals, or soot-generating impurities. 100% sacred, clean ingredients.',
        highlight: 'Zero Black Soot & Clean Flame'
      },
      {
        id: 'powders',
        title: 'Sacred Powders',
        tamil: 'புனித அபிஷேகப் பொருட்கள்',
        tag: 'Temple Grade',
        icon: Sparkles,
        iconBg: 'bg-rose-100 text-rose-700',
        description: 'Pure Kungumam, bright Manjal, soothing Sandhanam, and divine Thiruneeru handcrafted for daily rituals.',
        highlight: 'Fresh Botanical Grinding'
      },
      {
        id: 'aroma',
        title: 'Divine Fragrance',
        tamil: 'நறுமண சாம்பிராணி',
        tag: 'Pure Benzoin',
        icon: Award,
        iconBg: 'bg-amber-100 text-amber-800',
        description: 'Traditional benzoin cup sambrani and natural aromatics that purify indoor spaces and invite serenity.',
        highlight: 'Long-Lasting Temple Aroma'
      },
      {
        id: 'packs',
        title: 'Complete Pooja Kits',
        tamil: 'பூஜை காம்போ தொகுப்பு',
        tag: 'All-in-One',
        icon: Truck,
        iconBg: 'bg-blue-100 text-blue-800',
        description: 'Convenient travel packs, festive combos, and bulk custom temple orders delivered fresh across India.',
        highlight: 'Safe Doorstep Delivery'
      }
    ]
  },
  muslim: {
    id: 'muslim',
    label: 'Muslim',
    collectionName: 'Islamic Spiritual Collection',
    announcementText: 'Pure peace. Timeless fragrance.',
    announcementLinkText: 'Explore Islamic collection offers',
    barGradient: 'linear-gradient(90deg, #063b29 0%, #0f6a4a 55%, #0c543b 100%)',
    activePillClass: 'bg-gradient-to-r from-[#12845d] to-[#0f6a4a] text-white shadow-sm ring-1 ring-[#c69b3c]/70',
    footerOverlay: 'linear-gradient(rgba(6, 59, 41, 0.84), rgba(6, 59, 41, 0.84))',
    trustText: '100% Alcohol-Free & Authentic • Pure Spiritual & Sunnah Essentials',
    trustRight: ['Handpicked & Pure', 'Fast Delivery Across India'],
    trustLinkText: 'Custom Gift Hampers Available',
    heroBadge: 'Vedha Devotional Mart • Islamic Collection',
    heroTitleLine1: 'Bringing Pure Peace',
    heroTitleLine2: 'to Every Prayer',
    heroSubtitle:
      'Discover authentic alcohol-free Attars, rich Bakhoor & Oudh, embroidered prayer mats (Janamaz), Tasbeeh beads, and thoughtful Islamic gift hampers.',
    heroPrimaryCta: 'Explore Islamic Store',
    heroBg: 'bg-gradient-to-b from-[#eaf6f0] via-[#f4faf7] to-[#eef7f3]',
    pageBg: 'bg-[#f4faf7]',
    sectionBg: 'bg-[#f4faf7]',
    comboBg: 'bg-gradient-to-r from-[#e3f3ec] via-[#edf8f3] to-[#f4faf7]',
    heroChips: ['Attar & Oudh', 'Bakhoor', 'Prayer Mats', 'Tasbeeh', 'Miswak', 'Islamic Gift Sets'],
    heroStats: [
      { value: '100%', label: 'Alcohol-Free' },
      { value: 'Authentic', label: 'Pure Fragrances' },
      { value: 'Pan India', label: 'Safe Delivery' }
    ],
    categoriesTitle: 'Explore Islamic Categories',
    categoriesSubtitle: 'Carefully selected pure fragrances, prayer essentials, and thoughtful spiritual gifts for every home and occasion.',
    productsTitle: 'Islamic Spiritual Essentials',
    productsSubtitle: 'Products uploaded under Muslim or All stores appear here automatically.',
    emptyTitle: 'Islamic Collection Coming Soon',
    emptySubtitle: 'New Attar, Bakhoor, Prayer Mat, and Tasbeeh products are being added. Admins can upload them under the "Muslim" category.',
    offersBadge: 'Special Islamic Collection Deals',
    offersTitle: 'Islamic Offers',
    offersSubtitle: 'Explore pure alcohol-free attars, bakhoor incense, prayer mats, and spiritual gifts at special prices.',
    offersSearchPlaceholder: 'Search attar, bakhoor, prayer mats, tasbeeh...',
    comboBadge: 'Featured Spiritual Gift Set',
    comboTitle: 'Complete Prayer & Fragrance Set',
    comboSubtitle:
      'Ideal for daily Salah, Ramadan gifting, Eid celebrations, and housewarmings—curated with authentic quality and graceful packaging.',
    comboItems: [
      { title: 'Pure Attar', detail: 'Alcohol-free oil' },
      { title: 'Bakhoor & Oudh', detail: 'Rich serene aroma' },
      { title: 'Prayer Mat', detail: 'Soft embroidered' },
      { title: 'Pearl Tasbeeh', detail: '99 or 33 beads' },
      { title: 'Natural Miswak', detail: 'Traditional care' },
      { title: 'Gift Packaging', detail: 'Ready to present' }
    ],
    comboCaption: 'Thoughtful Gift Sets • Custom Bulk Orders Welcome',
    promiseBadge: 'Authenticity & Serenity',
    promiseSubtitle:
      'At Vedha Devotional Mart, we respect every faith tradition with honesty and care. Our Islamic collection focuses on pure, alcohol-free, high-quality prayer and home fragrance essentials.',
    whySubtitle:
      'Dedicated to purity, respectful sourcing, and dependable delivery for families across India.',
    ctaTag: 'Ramadan, Eid & Nikah Gifting',
    ctaTitle: 'Need Custom Gift Boxes or Bulk Orders?',
    ctaSubtitle:
      'Order personalized attar, tasbeeh, bakhoor, and prayer mat hampers for weddings, community events, and festivals.',
    categories: [
      { id: 'attar', name: 'Attar & Perfumes', subtitle: 'Alcohol-Free Pure Oils', tamil: 'அத்தர்', filterKey: 'Attar', icon: Droplets, accent: 'from-emerald-500/15 to-teal-500/5', border: 'hover:border-emerald-300', pill: 'bg-emerald-50 text-emerald-800' },
      { id: 'bakhoor', name: 'Bakhoor & Oudh', subtitle: 'Rich Home Fragrance', tamil: 'பக்கூர் / ஊத்', filterKey: 'Bakhoor', icon: Flame, accent: 'from-amber-500/15 to-emerald-500/5', border: 'hover:border-emerald-300', pill: 'bg-emerald-50 text-emerald-800' },
      { id: 'janamaz', name: 'Prayer Mats', subtitle: 'Comfort Janamaz', tamil: 'ஜானமாஸ்', filterKey: 'Prayer Mat', icon: Package, accent: 'from-teal-500/15 to-emerald-500/5', border: 'hover:border-teal-300', pill: 'bg-teal-50 text-teal-800' },
      { id: 'tasbeeh', name: 'Tasbeeh Beads', subtitle: 'Pearl & Wood Counts', tamil: 'தஸ்பீஹ்', filterKey: 'Tasbeeh', icon: Star, accent: 'from-emerald-600/15 to-slate-500/5', border: 'hover:border-emerald-400', pill: 'bg-emerald-100 text-emerald-900' },
      { id: 'miswak', name: 'Miswak & Care', subtitle: 'Natural Sunnah Stick', tamil: 'மிஸ்வாக்', filterKey: 'Miswak', icon: ShieldCheck, accent: 'from-lime-500/15 to-emerald-500/5', border: 'hover:border-emerald-300', pill: 'bg-emerald-50 text-emerald-800' },
      { id: 'gifts', name: 'Gift Hampers', subtitle: 'Eid & Nikah Combos', tamil: 'பரிசுத் தொகுப்பு', filterKey: 'Gift', icon: Gift, accent: 'from-amber-400/20 to-emerald-500/10', border: 'hover:border-emerald-400', pill: 'bg-emerald-100 text-emerald-900' }
    ],
    pillars: [
      { id: 'alcohol-free', title: '100% Alcohol-Free', tamil: 'கலப்படமற்ற தூய்மை', tag: 'Pure Oils', icon: Droplets, iconBg: 'bg-emerald-100 text-emerald-800', description: 'Concentrated attars and fragrant oils crafted without harsh synthetic alcohols.', highlight: 'Gentle & Long-Lasting' },
      { id: 'serenity', title: 'Authentic Bakhoor', tamil: 'நறுமண பக்கூர்', tag: 'Rich Aroma', icon: Flame, iconBg: 'bg-teal-100 text-teal-800', description: 'Warm, soothing oudh and bakhoor blends for peaceful evenings and special gatherings.', highlight: 'Calm Home Atmosphere' },
      { id: 'quality', title: 'Trusted Quality', tamil: 'நம்பகமான தரம்', tag: 'Handpicked', icon: ShieldCheck, iconBg: 'bg-emerald-100 text-emerald-900', description: 'Every prayer mat, tasbeeh, and fragrance bottle is inspected carefully before dispatch.', highlight: 'Quality Assured' },
      { id: 'gifting', title: 'Graceful Gifting', tamil: 'சிறப்பு பரிசுகள்', tag: 'Eid & Nikah', icon: Gift, iconBg: 'bg-amber-100 text-amber-800', description: 'Curated combo sets suitable for Ramadan, Eid, weddings, and family celebrations.', highlight: 'Custom Bulk Hampers' },
      { id: 'delivery', title: 'Fast Safe Delivery', tamil: 'விரைவான டெலிவரி', tag: 'Pan India', icon: Truck, iconBg: 'bg-sky-100 text-sky-800', description: 'Leak-proof fragrance packaging with reliable doorstep delivery across India.', highlight: 'Secure Packaging' }
    ]
  },
  christian: {
    id: 'christian',
    label: 'Christian',
    collectionName: 'Christian Faith Collection',
    announcementText: 'Quiet grace. Warm light.',
    announcementLinkText: 'Explore Christian collection offers',
    barGradient: 'linear-gradient(90deg, #0f243d 0%, #1e3a5f 55%, #16304f 100%)',
    activePillClass: 'bg-gradient-to-r from-[#275184] to-[#1e3a5f] text-white shadow-sm ring-1 ring-[#c5a059]/70',
    footerOverlay: 'linear-gradient(rgba(15, 36, 61, 0.85), rgba(15, 36, 61, 0.85))',
    trustText: 'Pure Beeswax, Frankincense & Faith Essentials • Delivered with Care',
    trustRight: ['Authentic & Pure', 'Fast Delivery Across India'],
    trustLinkText: 'Custom Church & Gift Packs',
    heroBadge: 'Vedha Devotional Mart • Christian Collection',
    heroTitleLine1: 'Graceful Essentials',
    heroTitleLine2: 'for Prayer & Home',
    heroSubtitle:
      'Explore pure beeswax church candles, golden frankincense resin, handcrafted rosary beads, wooden crosses, anointing oils, and thoughtful faith gift sets.',
    heroPrimaryCta: 'Explore Christian Store',
    heroBg: 'bg-gradient-to-b from-[#edf3fa] via-[#f5f8fc] to-[#eef3f9]',
    pageBg: 'bg-[#f5f8fc]',
    sectionBg: 'bg-[#f5f8fc]',
    comboBg: 'bg-gradient-to-r from-[#e6eef7] via-[#eff4fa] to-[#f5f8fc]',
    heroChips: ['Church Candles', 'Rosary Beads', 'Frankincense', 'Holy Oils', 'Wooden Cross', 'Gift Hampers'],
    heroStats: [
      { value: '100%', label: 'Pure Beeswax' },
      { value: 'Authentic', label: 'Faith Essentials' },
      { value: 'Pan India', label: 'Safe Delivery' }
    ],
    categoriesTitle: 'Browse Faith Categories',
    categoriesSubtitle: 'Carefully curated prayer candles, incense resins, rosaries, and altar essentials made with reverence and purity.',
    productsTitle: 'Christian Faith Essentials',
    productsSubtitle: 'Products uploaded under Christian or All stores appear here automatically.',
    emptyTitle: 'Christian Collection Coming Soon',
    emptySubtitle: 'New Church Candles, Frankincense, Rosary, and Anointing Oil products are being added. Admins can upload them under the "Christian" category.',
    offersBadge: 'Graceful Festive Collection Deals',
    offersTitle: 'Christian Offers',
    offersSubtitle: 'Shop pure candles, golden frankincense, handcrafted rosaries, and prayer gift sets at special prices.',
    offersSearchPlaceholder: 'Search candles, rosary, frankincense, oils...',
    comboBadge: 'Featured Prayer Gift Set',
    comboTitle: 'Home Altar & Prayer Essentials Set',
    comboSubtitle:
      'Thoughtfully gathered for daily family prayers, church offerings, Christmas, Easter, and baptism gifting.',
    comboItems: [
      { title: 'Beeswax Candles', detail: 'Clean calm glow' },
      { title: 'Frankincense', detail: 'Pure incense resin' },
      { title: 'Rosary Beads', detail: 'Pearl & wood craft' },
      { title: 'Holy Oil', detail: 'Pure anointing blend' },
      { title: 'Wooden Cross', detail: 'Handcrafted finish' },
      { title: 'Gift Packaging', detail: 'Ready to bless & gift' }
    ],
    comboCaption: 'Ideal for Homes, Parishes & Bulk Festival Orders',
    promiseBadge: 'Reverence & Purity',
    promiseSubtitle:
      'At Vedha Devotional Mart, every prayer essential is chosen for purity, durability, and quiet dignity—supporting your daily devotions and church traditions.',
    whySubtitle:
      'Dedicated to clean-burning candles, pure incense, respectful craftsmanship, and dependable delivery.',
    ctaTag: 'Christmas, Easter & Church Bulk',
    ctaTitle: 'Need Custom Gift Hampers or Bulk Church Orders?',
    ctaSubtitle:
      'Request custom quantities of candles, frankincense resin, rosaries, and prayer kits for parishes, retreats, and family milestones.',
    categories: [
      { id: 'candles', name: 'Church Candles', subtitle: 'Clean Beeswax Glow', tamil: 'மெழுகுவர்த்தி', filterKey: 'Candle', icon: Flame, accent: 'from-sky-500/15 to-blue-500/5', border: 'hover:border-sky-300', pill: 'bg-sky-50 text-sky-900' },
      { id: 'rosary', name: 'Rosary Beads', subtitle: 'Pearl & Wood Craft', tamil: 'ஜெபமாலை', filterKey: 'Rosary', icon: Heart, accent: 'from-blue-500/15 to-indigo-500/5', border: 'hover:border-blue-300', pill: 'bg-blue-50 text-blue-900' },
      { id: 'frankincense', name: 'Frankincense', subtitle: 'Golden Incense Resin', tamil: 'சாம்பிராணி / தூபம்', filterKey: 'Frankincense', icon: Sparkles, accent: 'from-amber-500/15 to-sky-500/5', border: 'hover:border-sky-300', pill: 'bg-sky-50 text-sky-900' },
      { id: 'holy-oils', name: 'Anointing Oils', subtitle: 'Myrrh & Olive Blends', tamil: 'அபிஷேக எண்ணெய்', filterKey: 'Oil', icon: Droplets, accent: 'from-indigo-500/15 to-blue-500/5', border: 'hover:border-indigo-300', pill: 'bg-indigo-50 text-indigo-900' },
      { id: 'cross', name: 'Wooden Cross', subtitle: 'Wall & Altar Pieces', tamil: 'சிலுவை', filterKey: 'Cross', icon: ChristianCrossIcon, accent: 'from-slate-500/15 to-blue-500/5', border: 'hover:border-sky-400', pill: 'bg-sky-100 text-sky-950' },
      { id: 'books', name: 'Prayer & Gifts', subtitle: 'Devotional Hampers', tamil: 'பரிசுத் தொகுப்பு', filterKey: 'Book', icon: BookOpen, accent: 'from-amber-400/15 to-blue-500/5', border: 'hover:border-blue-400', pill: 'bg-blue-100 text-blue-900' }
    ],
    pillars: [
      { id: 'candles', title: 'Clean-Burning Wax', tamil: 'தூய மெழுகுவர்த்திகள்', tag: 'Low Smoke', icon: Flame, iconBg: 'bg-sky-100 text-sky-900', description: 'Steady, peaceful flames crafted for home altars, vigils, and church services.', highlight: 'Pure & Steady Glow' },
      { id: 'resin', title: 'Golden Frankincense', tamil: 'நறுமண தூபம்', tag: 'Pure Resin', icon: Sparkles, iconBg: 'bg-blue-100 text-blue-900', description: 'Traditional aromatic incense resin that brings calm reverence to prayer spaces.', highlight: 'Natural Aromatic Blend' },
      { id: 'craft', title: 'Handcrafted Rosaries', tamil: 'கைவினை ஜெபமாலை', tag: 'Reverent Craft', icon: Heart, iconBg: 'bg-indigo-100 text-indigo-900', description: 'Durable wood and pearl rosaries and crosses finished with careful attention.', highlight: 'Lasting Keepsakes' },
      { id: 'purity', title: 'Trusted Purity', tamil: 'நம்பகமான தூய்மை', tag: 'Authentic', icon: ShieldCheck, iconBg: 'bg-emerald-100 text-emerald-800', description: 'Every oil, candle, and incense pack is selected with strict quality checks.', highlight: 'Carefully Verified' },
      { id: 'delivery', title: 'Bulk & Parish Support', tamil: 'தேவாலய ஆர்டர்கள்', tag: 'Pan India', icon: Truck, iconBg: 'bg-slate-100 text-slate-800', description: 'Safe cushioned shipping for individual homes, Christmas gifts, and church events.', highlight: 'Reliable Dispatch' }
    ]
  }
};
