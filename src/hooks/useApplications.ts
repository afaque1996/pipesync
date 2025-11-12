import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

export const APPLICATION_STATUSES = [
  'APPLIED',
  'INTERVIEWING',
  'ON_SITE',
  'OFFER',
  'HIRED',
  'REJECTED',
  'ON_HOLD',
] as const

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number]

export type ApplicationRecord = {
  id: string
  company: string
  role: string
  location: string | null
  source: string | null
  applied_date: string
  current_status: ApplicationStatus
  next_action: string | null
  next_action_date: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export type ApplicationInsert = {
  company: string
  role: string
  location?: string | null
  source?: string | null
  applied_date: string
  current_status: ApplicationStatus
  next_action?: string | null
  next_action_date?: string | null
  notes?: string | null
}

export type ApplicationUpdate = Partial<
  Omit<ApplicationRecord, 'id' | 'created_at' | 'updated_at'>
>

type UseApplicationsReturn = {
  applications: ApplicationRecord[]
  loading: boolean
  error: string | null
  isCreating: boolean
  updatingId: string | null
  deletingId: string | null
  refetch: () => Promise<void>
  addApplication: (payload: ApplicationInsert) => Promise<void>
  updateApplication: (id: string, updates: ApplicationUpdate) => Promise<void>
  deleteApplication: (id: string) => Promise<void>
}

export function useApplications(): UseApplicationsReturn {
  const [applications, setApplications] = useState<ApplicationRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const refetch = useCallback(async () => {
    setLoading(true)
    setError(null)

    const { data, error } = await supabase
      .from('applications')
      .select('*')
      .order('applied_date', { ascending: false })

    if (error) {
      setError(error.message)
      setApplications([])
    } else {
      setApplications((data as ApplicationRecord[]) ?? [])
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    void refetch()
  }, [refetch])

  const addApplication = useCallback(
    async (payload: ApplicationInsert) => {
      setIsCreating(true)
      setError(null)
      const { error } = await supabase.from('applications').insert([payload])
      if (error) {
        setError(error.message)
      } else {
        await refetch()
      }
      setIsCreating(false)
    },
    [refetch],
  )

  const updateApplication = useCallback(
    async (id: string, updates: ApplicationUpdate) => {
      setUpdatingId(id)
      setError(null)
      const { error } = await supabase
        .from('applications')
        .update(updates)
        .eq('id', id)
      if (error) {
        setError(error.message)
      } else {
        await refetch()
      }
      setUpdatingId(null)
    },
    [refetch],
  )

  const deleteApplication = useCallback(
    async (id: string) => {
      setDeletingId(id)
      setError(null)
      const { error } = await supabase.from('applications').delete().eq('id', id)
      if (error) {
        setError(error.message)
      } else {
        await refetch()
      }
      setDeletingId(null)
    },
    [refetch],
  )

  return {
    applications,
    loading,
    error,
    isCreating,
    updatingId,
    deletingId,
    refetch,
    addApplication,
    updateApplication,
    deleteApplication,
  }
}
