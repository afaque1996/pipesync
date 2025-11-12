import type { ChangeEvent, FormEvent } from 'react'
import { useState } from 'react'
import type {
  ApplicationInsert,
  ApplicationStatus,
} from '../hooks/useApplications'
import { formatStatusLabel } from '../lib/helpers'

type FormState = {
  company: string
  role: string
  location: string
  source: string
  applied_date: string
  current_status: ApplicationStatus
}

type Props = {
  onAdd: (payload: ApplicationInsert) => Promise<void> | void
  submitting?: boolean
  statuses: readonly ApplicationStatus[]
}

const defaultState = (): FormState => ({
  company: '',
  role: '',
  location: '',
  source: '',
  applied_date: new Date().toISOString().slice(0, 10),
  current_status: 'APPLIED',
})

export default function AddApplicationForm({
  onAdd,
  submitting = false,
  statuses,
}: Props) {
  const [formState, setFormState] = useState<FormState>(defaultState())
  const [touched, setTouched] = useState(false)

  const handleChange = (
    event:
      | ChangeEvent<HTMLInputElement>
      | ChangeEvent<HTMLTextAreaElement>
      | ChangeEvent<HTMLSelectElement>,
  ) => {
    const { name, value } = event.target
    setTouched(true)
    setFormState((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const payload: ApplicationInsert = {
      company: formState.company.trim(),
      role: formState.role.trim(),
      location: formState.location.trim() || null,
      source: formState.source.trim() || null,
      applied_date: formState.applied_date,
      current_status: formState.current_status,
    }

    await onAdd(payload)
    setTouched(false)
    setFormState(defaultState())
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="company" className="label-text">
          Company
        </label>
        <input
          id="company"
          name="company"
          required
          placeholder="Google"
          className="input-field"
          value={formState.company}
          onChange={handleChange}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="role" className="label-text">
          Role
        </label>
        <input
          id="role"
          name="role"
          required
          placeholder="Senior Software Engineer"
          className="input-field"
          value={formState.role}
          onChange={handleChange}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="location" className="label-text">
            Location
          </label>
          <input
            id="location"
            name="location"
            placeholder="Remote / NYC"
            className="input-field"
            value={formState.location}
            onChange={handleChange}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="source" className="label-text">
            Source
          </label>
          <input
            id="source"
            name="source"
            placeholder="Referral, LinkedIn, etc."
            className="input-field"
            value={formState.source}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="applied_date" className="label-text">
            Applied On
          </label>
          <input
            type="date"
            id="applied_date"
            name="applied_date"
            required
            className="input-field"
            value={formState.applied_date}
            onChange={handleChange}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="current_status" className="label-text">
            Status
          </label>
          <div className="fancy-select-wrapper">
            <select
              id="current_status"
              name="current_status"
              className="fancy-select"
              value={formState.current_status}
              onChange={handleChange}
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {formatStatusLabel(status)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <button
        type="submit"
        className="primary-btn w-full"
        disabled={submitting || !touched}
      >
        {submitting ? 'Saving...' : 'Add Application'}
      </button>
    </form>
  )
}
