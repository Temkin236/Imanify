import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useI18n } from '../i18n';
import { IconButton } from './ui';

export const MIN_PASSWORD = 8;

export function PasswordField({ id, label, value, onChange, isNew }: {
  id: string; label: string; value: string; onChange: (value: string) => void; isNew?: boolean;
}) {
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold">{label}</label>
      <div className="relative">
        <input
          id={id} type={visible ? 'text' : 'password'} required dir="ltr" className="field pe-14"
          autoComplete={isNew ? 'new-password' : 'current-password'} aria-describedby={isNew ? `${id}-hint` : undefined}
          value={value} onChange={(e) => onChange(e.target.value)}
        />
        <IconButton label={t(visible ? 'auth.hidePassword' : 'auth.showPassword')} icon={visible ? EyeOff : Eye}
          onClick={() => setVisible(!visible)} className="absolute end-1 top-1/2 -translate-y-1/2" />
      </div>
      {isNew && <p id={`${id}-hint`} className="mt-1 text-sm text-muted">{t('auth.passwordHint')}</p>}
    </div>
  );
}
