import { useEffect, useMemo, useState } from 'react'
import AddApplicationForm from './components/AddApplicationForm'
import ApplicationTable from './components/ApplicationTable'
import { type ApplicationStatus, useApplications } from './hooks/useApplications'
import { formatStatusLabel } from './lib/helpers'

type StatusFilter = ApplicationStatus | 'ALL'
const PAGE_SIZE = 6
const STATUS_PRIORITY: ApplicationStatus[] = [
  'HIRED',
  'INTERVIEWING',
  'APPLIED',
  'REJECTED',
  'OFFER',
  'ON_SITE',
  'ON_HOLD',
]

const statusRank = (status: ApplicationStatus) => {
  const idx = STATUS_PRIORITY.indexOf(status)
  return idx === -1 ? STATUS_PRIORITY.length : idx
}

export default function App() {
  const {
    applications,
    loading,
    error,
    isCreating,
    updatingId,
    deletingId,
    addApplication,
    updateApplication,
    deleteApplication,
  } = useApplications()

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL')
  const [currentPage, setCurrentPage] = useState(1)

  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const matchesSearch =
        searchTerm.trim().length === 0 ||
        app.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.role.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesStatus =
        statusFilter === 'ALL' || app.current_status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [applications, searchTerm, statusFilter])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredApplications.length / PAGE_SIZE),
  )

  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, statusFilter])

  useEffect(() => {
    setCurrentPage((prev) => Math.min(prev, totalPages))
  }, [totalPages])

  const orderedApplications = useMemo(() => {
    return [...filteredApplications].sort((a, b) => {
      const rankDiff =
        statusRank(a.current_status) - statusRank(b.current_status)
      if (rankDiff !== 0) return rankDiff
      return (
        new Date(b.applied_date).getTime() -
        new Date(a.applied_date).getTime()
      )
    })
  }, [filteredApplications])

  const paginatedApplications = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE
    return orderedApplications.slice(startIndex, startIndex + PAGE_SIZE)
  }, [orderedApplications, currentPage])

  const nextActionCount = useMemo(
    () =>
      applications.filter((app) => {
        if (!app.next_action_date) return false
        const actionDate = new Date(app.next_action_date)
        const tomorrow = new Date()
        tomorrow.setDate(tomorrow.getDate() + 1)
        return actionDate <= tomorrow
      }).length,
    [applications],
  )

  const interviewingCount = useMemo(
    () =>
      applications.filter((app) => app.current_status === 'INTERVIEWING')
        .length,
    [applications],
  )

  const statusBreakdown = useMemo(() => {
    const counts = applications.reduce(
      (acc, app) => {
        acc[app.current_status] = (acc[app.current_status] ?? 0) + 1
        return acc
      },
      {} as Record<ApplicationStatus, number>,
    )

    return STATUS_PRIORITY.map((status) => ({
      status,
      count: counts[status] ?? 0,
    })).sort((a, b) => statusRank(a.status) - statusRank(b.status))
  }, [applications])

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10">
        <header className="mb-10 space-y-3 text-center lg:text-left">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-pipeline-primary">
            PipeSync
          </p>
          <h1 className="font-display text-4xl font-semibold text-white">
            Personal job-application command center
          </h1>
          <p className="text-base text-slate-400">
            Track every opportunity, follow up at the perfect moment, and keep
            your search organized without the chaos.
          </p>
        </header>

        {error && (
          <div className="mb-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-100">
            {error}
          </div>
        )}

        <section className="card mb-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="card-heading">Snapshot</p>
              <h2 className="text-2xl font-semibold text-white">
                PipeSync Overview
              </h2>
            </div>
            <p className="text-sm font-semibold text-slate-300">
              Total tracked · {applications.length}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-white/5 bg-gradient-to-br from-white/10 to-white/0 p-4 shadow-inner">
              <p className="text-xs uppercase tracking-widest text-slate-400">
                In interviews
              </p>
              <p className="text-3xl font-bold text-white">{interviewingCount}</p>
            </div>
            <div className="rounded-2xl border border-white/5 bg-gradient-to-br from-pipeline-primary/20 to-pipeline-secondary/10 p-4 shadow-inner">
              <p className="text-xs uppercase tracking-widest text-slate-200">
                Next actions
              </p>
              <p className="text-3xl font-bold text-white">{nextActionCount}</p>
            </div>
            <div className="rounded-2xl border border-white/5 bg-gradient-to-br from-white/5 to-white/0 p-4 shadow-inner sm:col-span-2 lg:col-span-1">
              <p className="text-xs uppercase tracking-widest text-slate-200">
                Active roles
              </p>
              <p className="text-3xl font-bold text-white">
                {applications.length}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 text-xs">
            {statusBreakdown.map(({ status, count }) => (
              <span
                key={status}
                className="rounded-full border border-white/10 bg-white/5 px-4 py-1 font-semibold text-slate-200"
              >
                {formatStatusLabel(status)} · {count}
              </span>
            ))}
          </div>
        </section>

        <section className="card mb-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="card-heading">Add application</p>
              <h2 className="text-xl font-semibold text-white">
                Log a new opportunity
              </h2>
            </div>
            <div className="rounded-full border border-white/10 bg-white/5 px-4 py-1 text-xs text-slate-300">
              {applications.length} total entries
            </div>
          </div>
          <AddApplicationForm
            statuses={STATUS_PRIORITY}
            onAdd={addApplication}
            submitting={isCreating}
          />
        </section>

        <section className="card mb-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="card-heading">Focus</p>
              <h2 className="text-xl font-semibold text-white">
                Filter and search
              </h2>
            </div>
            <button
              type="button"
              className="text-xs font-semibold text-slate-400 transition hover:text-slate-100"
              onClick={() => {
                setSearchTerm('')
                setStatusFilter('ALL')
              }}
            >
              Reset
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-[2fr,1fr]">
            <input
              className="input-field rounded-xl"
              placeholder="Search by company or role"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
            <div className="fancy-select-wrapper">
              <select
                className="fancy-select"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as StatusFilter)
                }
              >
                <option value="ALL">All statuses</option>
                {STATUS_PRIORITY.map((status) => (
                  <option key={status} value={status}>
                    {formatStatusLabel(status)}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 text-xs text-slate-300">
            {STATUS_PRIORITY.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() =>
                  setStatusFilter((prev) =>
                    prev === status ? 'ALL' : status,
                  )
                }
                className={`rounded-full border px-3 py-1 font-semibold transition ${
                  statusFilter === status
                    ? 'border-pipeline-primary bg-pipeline-primary/20 text-white'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/30'
                }`}
              >
                {formatStatusLabel(status)}
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <ApplicationTable
            applications={paginatedApplications}
            statusOptions={STATUS_PRIORITY}
            loading={loading}
            onUpdate={updateApplication}
            onDelete={deleteApplication}
            updatingId={updatingId}
            deletingId={deletingId}
            pagination={{
              currentPage,
              totalPages,
              pageSize: PAGE_SIZE,
              totalItems: filteredApplications.length,
              onPageChange: setCurrentPage,
            }}
            emptyStateMessage={
              filteredApplications.length
                ? 'No applications on this page.'
                : 'No applications match your filters just yet.'
            }
          />
        </section>
      </div>
    </div>
  )
}
