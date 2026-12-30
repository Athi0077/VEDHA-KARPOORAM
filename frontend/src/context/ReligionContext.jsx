import { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { RELIGION_CONFIG } from '../utils/religionConfig';

const STORAGE_KEY = 'vedha_active_religion';
const VALID_RELIGIONS = ['hindu', 'muslim', 'christian'];

const ReligionContext = createContext(null);

const getInitialReligion = () => {
  if (typeof window === 'undefined') return 'hindu';
  try {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = String(params.get('store') || '').trim().toLowerCase();
    if (VALID_RELIGIONS.includes(fromQuery)) {
      localStorage.setItem(STORAGE_KEY, fromQuery);
      return fromQuery;
    }
    const stored = String(localStorage.getItem(STORAGE_KEY) || '').trim().toLowerCase();
    if (VALID_RELIGIONS.includes(stored)) {
      return stored;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'hindu';
};

export const ReligionProvider = ({ children }) => {
  const [activeReligion, setActiveReligionState] = useState(getInitialReligion);

  const setActiveReligion = (religion) => {
    const next = VALID_RELIGIONS.includes(religion) ? religion : 'hindu';
    setActiveReligionState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage access errors
    }
  };

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-religion', activeReligion);
    }
  }, [activeReligion]);

  const theme = useMemo(
    () => RELIGION_CONFIG[activeReligion] || RELIGION_CONFIG.hindu,
    [activeReligion]
  );

  const value = useMemo(
    () => ({ activeReligion, setActiveReligion, theme }),
    [activeReligion, theme]
  );

  return (
    <ReligionContext.Provider value={value}>
      {children}
    </ReligionContext.Provider>
  );
};

export const useReligion = () => {
  const ctx = useContext(ReligionContext);
  if (!ctx) {
    throw new Error('useReligion must be used inside a ReligionProvider');
  }
  return ctx;
};
