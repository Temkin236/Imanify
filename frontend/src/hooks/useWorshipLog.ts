import { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useStored, userKey } from '../lib/storage';
import { EMPTY_LOG, type WorshipLog } from '../services/worshipLog';

/** The fasting and night prayer log of this person on this device. */
export function useWorshipLog(): [WorshipLog, (change: (log: WorshipLog) => WorshipLog) => boolean] {
  const { user } = useAuth();
  const [saved, save] = useStored<Partial<WorshipLog>>(userKey(user.id, 'ramadan'), EMPTY_LOG);
  // Logs from before this version lack the newer parts.
  const log = useMemo(() => ({ ...EMPTY_LOG, ...saved }), [saved]);
  return [log, (change) => save((current) => change({ ...EMPTY_LOG, ...current }))];
}
