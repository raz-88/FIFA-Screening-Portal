import { useMemo, useState } from 'react'
import { Download, FileText, Search } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { ROLE_LABELS } from '../constants/roles'
import { isHostelDeskRole } from '../constants/hostels'
import useStudents from '../hooks/useStudents'
import { studentStatusClass, studentStatusLabel } from '../utils/studentStatus'
import { exportStudentsExcel, exportStudentsPdf } from '../utils/studentExports'

const isCurrentlyOut = (student) => ['CHECKED_OUT', 'CHECK_OUT'].includes(student.currentStatus)
const isCheckedIn = (student) => ['CHECKED_IN', 'CHECK_IN'].includes(student.currentStatus)

export default function DeskStudents() {
  const { userRole } = useAuth()
  const { students, loading, error } = useStudents(isHostelDeskRole(userRole) ? userRole : '')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const visibleStudents = useMemo(() => students.filter((student) => {
    const matchesSearch = [student.name, student.registrationId, student.mobile].some((value) => String(value || '').toLowerCase().includes(search.trim().toLowerCase()))
    const matchesStatus = !status || (status === 'CHECKED_OUT' ? isCurrentlyOut(student) : status === 'CHECKED_IN' ? isCheckedIn(student) : (student.currentStatus || 'REGISTERED') === 'REGISTERED')
    return matchesSearch && matchesStatus
  }).sort((first, second) => String(first.name || '').localeCompare(String(second.name || ''))), [students, search, status])
  const title = `${ROLE_LABELS[userRole]} student attendance report`
  return <><header className="page-header"><div><p className="eyebrow">Hostel operations</p><h1>{ROLE_LABELS[userRole]} students</h1><p>View student status and export hostel attendance and checkpoint details.</p></div><div className="export-actions"><button className="secondary-button" onClick={() => exportStudentsExcel(visibleStudents, `${userRole.toLowerCase()}-student-attendance`)}><Download size={16} />Excel</button><button className="secondary-button" onClick={() => exportStudentsPdf(visibleStudents, title, `${userRole.toLowerCase()}-student-attendance`)}><FileText size={16} />PDF</button></div></header>{error && <p className="form-error">{error}</p>}<section className="stats-grid compact-stats"><article className="stat-card accent"><span>Registered</span><strong>{loading ? '—' : students.length}</strong></article><article className="stat-card"><span>Checked out</span><strong>{loading ? '—' : students.filter(isCurrentlyOut).length}</strong></article><article className="stat-card"><span>Checked in</span><strong>{loading ? '—' : students.filter(isCheckedIn).length}</strong></article></section><section className="panel desk-student-list"><div className="list-toolbar"><div className="input-wrap"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search hostel students" /></div><label className="status-filter">Status<select value={status} onChange={(event) => setStatus(event.target.value)}><option value="">All students</option><option value="REGISTERED">Registered</option><option value="CHECKED_OUT">Checked out</option><option value="CHECKED_IN">Checked in</option></select></label></div><div className="table-wrap"><table className="students-table"><thead><tr>{['S.N.', 'Registration ID', 'Name', 'Mobile', 'Current Status'].map((heading) => <th key={heading}>{heading}</th>)}</tr></thead><tbody>{loading ? <tr><td className="table-empty" colSpan="5">Loading students…</td></tr> : visibleStudents.length === 0 ? <tr><td className="table-empty" colSpan="5">No students match your filter.</td></tr> : visibleStudents.map((student, index) => <tr key={student.id}><td>{index + 1}</td><td>{student.registrationId}</td><td>{student.name}</td><td>{student.mobile}</td><td><span className={studentStatusClass(student)}>{studentStatusLabel(student)}</span></td></tr>)}</tbody></table></div></section></>
}
