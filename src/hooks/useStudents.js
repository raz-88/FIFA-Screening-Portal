import { useEffect, useState } from 'react'
import { subscribeToStudents } from '../services/studentService'

export default function useStudents(hostelRole = '') {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => subscribeToStudents(
    (records) => {
      setStudents(records)
      setLoading(false)
    },
    (snapshotError) => {
      setError(snapshotError.message || 'Unable to load student data.')
      setLoading(false)
    },
    hostelRole,
  ), [hostelRole])

  return { students, loading, error }
}
