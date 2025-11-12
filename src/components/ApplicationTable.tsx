import type {
  ApplicationRecord,
  ApplicationStatus,
  ApplicationUpdate,
} from '../hooks/useApplications'
import { formatStatusLabel } from '../lib/helpers'
import StatusBadge from './StatusBadge'

type PaginationState = {
  currentPage: number
  totalPages: number
  totalItems: number
  pageSize: number
  onPageChange: (page: number) => void
}

type Props = {
  applications: ApplicationRecord[]
  statusOptions: readonly ApplicationStatus[]
  loading: boolean
  onUpdate: (id: string, updates: ApplicationUpdate) => Promise<void>
  onDelete: (id: string) => Promise<void>
  updatingId: string | null
  deletingId: string | null
  pagination?: PaginationState
  emptyStateMessage?: string
}

const fallbackPagination = (totalItems: number): PaginationState => ({
  currentPage: 1,
  totalPages: 1,
  totalItems,
  pageSize: Math.max(totalItems, 1),
  onPageChange: () => {},
})

const intlDate = new Intl.DateTimeFormat(undefined, {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
})

export default function ApplicationTable({
  applications,
  statusOptions,
  loading,
  onUpdate,
  onDelete,
  updatingId,
  deletingId,
  pagination,
  emptyStateMessage,
}: Props) {
  const {
    currentPage,
    totalPages,
    totalItems,
    pageSize,
    onPageChange,
  } = pagination ?? fallbackPagination(applications.length)

  const showingStart =
    totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const showingEnd =
    totalItems === 0
      ? 0
      : showingStart + Math.max(applications.length - 1, 0)

  if (!applications.length && !loading) {
    const message =
      totalItems === 0
        ? 'No applications yet. Use the form to add your first opportunity.'
        : emptyStateMessage ?? 'No applications match your filters just yet.'

    return (
      <div className="card text-center text-sm text-slate-400">
        <p className="mb-2 text-base font-semibold text-slate-100">{message}</p>
        {totalItems === 0 && (
          <p>Once you add applications, they will appear in this table.</p>
        )}
      </div>
    )
  }

  return (
    <div className="card space-y-4">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-white/10 text-left text-sm text-slate-200">
          <thead className="text-xs uppercase tracking-wide text-slate-400">
            <tr>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Applied</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {applications.map((app) => (
              <tr key={app.id} className="align-top transition hover:bg-white/5">
                <td className="px-4 py-4">
                  <p className="font-semibold text-white">{app.company}</p>
                  {app.location && (
                    <p className="text-xs text-slate-400">{app.location}</p>
                  )}
                </td>
                <td className="px-4 py-4">
                  <p>{app.role}</p>
                  {app.source && (
                    <p className="text-xs text-slate-400">{app.source}</p>
                  )}
                </td>
                <td className="px-4 py-4">
                  <div className="flex flex-col gap-2">
                    <StatusBadge status={app.current_status} />
                    <div className="fancy-select-wrapper text-xs">
                      <select
                        className="fancy-select text-xs"
                        value={app.current_status}
                        onChange={(event) =>
                          void onUpdate(app.id, {
                            current_status: event.target
                              .value as ApplicationStatus,
                          })
                        }
                        disabled={updatingId === app.id}
                      >
                        {statusOptions.map((status) => (
                          <option key={status} value={status}>
                            {formatStatusLabel(status)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 text-xs text-slate-300">
                  {app.applied_date
                    ? intlDate.format(new Date(app.applied_date))
                    : '--'}
                </td>
                <td className="px-4 py-4 text-right">
                  <button
                    type="button"
                    className="text-sm font-semibold text-rose-300 transition hover:text-rose-200"
                    onClick={() => void onDelete(app.id)}
                    disabled={deletingId === app.id}
                  >
                    {deletingId === app.id ? 'Removing...' : 'Delete'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="table-pagination">
        <p>
          Showing {showingStart}-{showingEnd} of {totalItems} applications
        </p>
        <div className="flex flex-wrap items-center gap-3 text-white">
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold">
            Page {currentPage} / {totalPages}
          </span>
          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      </div>

      {loading && (
        <p className="text-center text-xs text-slate-400">
          Syncing latest updates...
        </p>
      )}
    </div>
  )
}
