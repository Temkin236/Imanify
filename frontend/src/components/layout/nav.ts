import {
  BookOpen, CalendarDays, Compass, HandHeart, Home, Info, MessageCircle, MoonStar, Settings, UserRound, type LucideIcon
} from 'lucide-react';
import type { MessageKey } from '../../i18n';
import type { Tab } from '../../lib/router';

export interface NavItem {
  tab: Tab;
  label: MessageKey;
  icon: LucideIcon;
}

export const NAV: NavItem[] = [
  { tab: 'home', label: 'nav.home', icon: Home },
  { tab: 'quran', label: 'nav.quran', icon: BookOpen },
  { tab: 'azkar', label: 'nav.azkar', icon: HandHeart },
  { tab: 'prayer', label: 'nav.prayer', icon: Compass },
  { tab: 'chat', label: 'nav.chat', icon: MessageCircle },
  { tab: 'ramadan', label: 'nav.ramadan', icon: MoonStar },
  { tab: 'calendar', label: 'nav.calendar', icon: CalendarDays },
  { tab: 'profile', label: 'nav.profile', icon: UserRound },
  { tab: 'settings', label: 'nav.settings', icon: Settings },
  { tab: 'about', label: 'nav.about', icon: Info }
];

/** The four screens with their own button on small screens. The rest are under "More". */
export const MOBILE_TABS: Tab[] = ['home', 'quran', 'prayer', 'azkar'];
