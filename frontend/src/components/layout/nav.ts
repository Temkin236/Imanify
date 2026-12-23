import {
  BookOpen, CalendarDays, Compass, HandHeart, Home, Info, MessageCircle, MoonStar, Settings, UserRound, type LucideIcon
} from 'lucide-react';
import type { MessageKey } from '../../i18n';
import type { Tab } from '../../lib/router';
import type { Tone } from '../ui';

export interface NavItem {
  tab: Tab;
  label: MessageKey;
  icon: LucideIcon;
  tone: Tone;
}

export const NAV: NavItem[] = [
  { tab: 'home', label: 'nav.home', icon: Home, tone: 'aurora' },
  { tab: 'quran', label: 'nav.quran', icon: BookOpen, tone: 'success' },
  { tab: 'azkar', label: 'nav.azkar', icon: HandHeart, tone: 'gold' },
  { tab: 'prayer', label: 'nav.prayer', icon: Compass, tone: 'sapphire' },
  { tab: 'chat', label: 'nav.chat', icon: MessageCircle, tone: 'violet' },
  { tab: 'ramadan', label: 'nav.ramadan', icon: MoonStar, tone: 'gold' },
  { tab: 'calendar', label: 'nav.calendar', icon: CalendarDays, tone: 'rose' },
  { tab: 'profile', label: 'nav.profile', icon: UserRound, tone: 'violet' },
  { tab: 'settings', label: 'nav.settings', icon: Settings, tone: 'sapphire' },
  { tab: 'about', label: 'nav.about', icon: Info, tone: 'aurora' }
];

/** The four screens with their own button on small screens. The rest are under "More". */
export const MOBILE_TABS: Tab[] = ['home', 'quran', 'prayer', 'azkar'];
