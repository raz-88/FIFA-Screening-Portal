import { Search } from 'lucide-react'
import { useState } from 'react'

export default function SearchStudent({ students = [], loading = false, onSearch, label = 'Find a student' }) {
  const [query, setQuery] = useState('')
  const submit = (event) => {
    event.preventDefault()
    const value = query.trim().toLowerCase()
    if (!value) return onSearch?.(null, [])
    const matches = students.filter((student) => [student.registrationId, student.name, student.mobile].some((field) => String(field || '').toLowerCase().includes(value)))
    matches.sort((a, b) => (String(a.registrationId) === query.trim() ? -1 : 0) - (String(b.registrationId) === query.trim() ? -1 : 0))
    onSearch?.(query.trim(), matches)
  }
  return <form className="search-box" onSubmit={submit}><label htmlFor="student-search"><strong>{label}</strong></label><div className="input-wrap"><Search size={18} /><input id="student-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Registration ID, student name, or mobile number" /></div><button className="primary-button" type="submit" disabled={loading}>{loading ? 'Loading students…' : 'Search student'}</button></form>
}
