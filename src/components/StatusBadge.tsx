import type { ApplicationStatus } from '../hooks/useApplications'
import { formatStatusLabel } from '../lib/helpers'

type Props = {
  status: ApplicationStatus | string
}

const styles: Record<ApplicationStatus, string> = {
  APPLIED: 'bg-sky-500/15 text-sky-200 border border-sky-500/30',
  INTERVIEWING: 'bg-amber-500/20 text-amber-100 border border-amber-500/30',
  ON_SITE: 'bg-purple-500/20 text-purple-100 border border-purple-500/30',
  OFFER: 'bg-emerald-500/20 text-emerald-100 border border-emerald-500/30',
  HIRED: 'bg-lime-500/20 text-lime-100 border border-lime-500/40',
  REJECTED: 'bg-rose-500/20 text-rose-100 border border-rose-500/30',
  ON_HOLD: 'bg-slate-500/20 text-slate-200 border border-slate-500/30',
}

export default function StatusBadge({ status }: Props) {
  const normalized = status.toUpperCase() as ApplicationStatus
  const className =
    styles[normalized] ??
    'bg-slate-600/30 text-slate-100 border border-white/10'

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${className}`}
    >
      {formatStatusLabel(status)}
    </span>
  )
}
