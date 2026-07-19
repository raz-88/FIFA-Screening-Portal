import { useMemo, useState } from 'react'
import { Download, FileText, Search } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { ROLE_LABELS } from '../constants/roles'
import { isHostelDeskRole } from '../constants/hostels'
import useStudents from '../hooks/useStudents'
import { recordBulkStudentAttendance } from '../services/studentService'
import { studentStatusClass, studentStatusLabel } from '../utils/studentStatus'
import { exportStudentsExcel, exportStudentsPdf } from '../utils/studentExports'

const isCurrentlyOut = (student) => ['CHECKED_OUT', 'CHECK_OUT'].includes(student.currentStatus)

export default function DeskStudents() {
  const { userRole, currentUser } = useAuth()
  const { students, loading, error } = useStudents(isHostelDeskRole(userRole) ? userRole : '')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState([])
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const visibleStudents = useMemo(() => students.filter((student) => [student.name, student.registrationId, student.mobile].some((value) => String(value || '').toLowerCase().includes(search.trim().toLowerCase()))).sort((first, second) => String(first.name || '').localeCompare(String(second.name || ''))), [students, search])
  const selectedStudents = students.filter((student) => selected.includes(student.id))
  const canCheckOut = selectedStudents.filter((student) => !isCurrentlyOut(student))
  const canCheckIn = selectedStudents.filter(isCurrentlyOut)
  const toggle = (id) => setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  const selectAll = () => setSelected((current) => current.length === visibleStudents.length ? [] : visibleStudents.map((student) => student.id))
  const applyBulk = async (event) => {
    const targets = event === 'CHECK_OUT' ? canCheckOut : canCheckIn
    if (!targets.length) return
    setSaving(true)
    setMessage('')
    try {
      await recordBulkStudentAttendance(targets, event, { uid: currentUser.uid, name: currentUser.displayName || currentUser.email || 'Unknown user', role: userRole })
      setSelected([])
      setMessage(`${targets.length} student${targets.length === 1 ? '' : 's'} ${event === 'CHECK_OUT' ? 'checked out' : 'checked in'} successfully.`)
    } catch (bulkError) {
      setMessage(bulkError.message || 'Unable to update the selected students.')
    } finally {
      setSaving(false)
    }
  }
  const title = `${ROLE_LABELS[userRole]} student attendance report`
  return <><header className="page-header"><div><p className="eyebrow">Hostel operations</p><h1>{ROLE_LABELS[userRole]} students</h1><p>Only students assigned to your hostel are shown. Select multiple students to check them in or out together.</p></div><div className="export-actions"><button className="secondary-button" onClick={() => exportStudentsExcel(students, `${userRole.toLowerCase()}-student-attendance`)}><Download size={16} />Excel</button><button className="secondary-button" onClick={() => exportStudentsPdf(students, title, `${userRole.toLowerCase()}-student-attendance`)}><FileText size={16} />PDF</button></div></header>{error && <p className="form-error">{error}</p>}{message && <p className={message.includes('successfully') ? 'form-success' : 'form-error'}>{message}</p>}<section className="stats-grid compact-stats"><article className="stat-card accent"><span>Hostel students</span><strong>{loading ? '—' : students.length}</strong></article><article className="stat-card"><span>Currently out</span><strong>{loading ? '—' : students.filter(isCurrentlyOut).length}</strong></article><article className="stat-card"><span>Available to check out</span><strong>{loading ? '—' : students.filter((student) => !isCurrentlyOut(student)).length}</strong></article></section><section className="panel desk-student-list"><div className="list-toolbar"><div className="input-wrap"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search hostel students" /></div><div className="bulk-actions"><span>{selected.length} selected</span><button className="primary-button" disabled={saving || !canCheckOut.length} onClick={() => applyBulk('CHECK_OUT')}>{saving ? 'Saving…' : `Bulk check out (${canCheckOut.length})`}</button><button className="secondary-button" disabled={saving || !canCheckIn.length} onClick={() => applyBulk('CHECK_IN')}>{saving ? 'Saving…' : `Bulk check in (${canCheckIn.length})`}</button></div></div><div className="table-wrap"><table className="students-table"><thead><tr><th><input aria-label="Select all visible students" type="checkbox" checked={visibleStudents.length > 0 && selected.length === visibleStudents.length} onChange={selectAll} /></th>{['S.N.', 'Registration ID', 'Name', 'Mobile', 'Status'].map((heading) => <th key={heading}>{heading}</th>)}</tr></thead><tbody>{loading ? <tr><td className="table-empty" colSpan="6">Loading students…</td></tr> : visibleStudents.length === 0 ? <tr><td className="table-empty" colSpan="6">No students match your search.</td></tr> : visibleStudents.map((student, index) => <tr key={student.id}><td><input aria-label={`Select ${student.name}`} type="checkbox" checked={selected.includes(student.id)} onChange={() => toggle(student.id)} /></td><td>{index + 1}</td><td>{student.registrationId}</td><td>{student.name}</td><td>{student.mobile}</td><td><span className={studentStatusClass(student)}>{studentStatusLabel(student)}</span></td></tr>)}</tbody></table></div></section></>
}
