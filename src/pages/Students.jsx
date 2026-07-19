import { useMemo, useState } from 'react'
import { Download, FileText, Search } from 'lucide-react'
import useStudents from '../hooks/useStudents'
import { studentStatusClass, studentStatusLabel } from '../utils/studentStatus'
import { exportStudentsExcel, exportStudentsPdf } from '../utils/studentExports'

const checkedOutStatuses = new Set(['CHECK_OUT', 'CHECKED_OUT', 'VENUE_301_CHECKED_OUT', 'VENUE_501_CHECKED_OUT'])

export default function Students() {
  const { students, loading, error } = useStudents()
  const [search, setSearch] = useState('')
  const [hostel, setHostel] = useState('')
  const [status, setStatus] = useState('')
  const hostels = useMemo(() => [...new Set(students.map((student) => student.hostel).filter(Boolean))].sort(), [students])
  const statuses = useMemo(() => [...new Set(students.map((student) => student.currentStatus || 'REGISTERED'))].sort(), [students])
  const filteredStudents = useMemo(() => students.filter((student) => {
    const term = search.trim().toLowerCase()
    const matchesSearch = !term || [student.registrationId, student.name, student.mobile].some((value) => String(value || '').toLowerCase().includes(term))
    const matchesStatus = !status || (status === 'CURRENTLY_CHECKED_OUT' ? checkedOutStatuses.has(student.currentStatus) : (student.currentStatus || 'REGISTERED') === status)
    return matchesSearch && (!hostel || student.hostel === hostel) && matchesStatus
  }).sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''))), [students, search, hostel, status])
  return <><header className="page-header"><div><p className="eyebrow">Registration data</p><h1>Students</h1><p>{loading ? 'Loading student records…' : `${students.length} student record${students.length === 1 ? '' : 's'} imported.`}</p></div><div className="export-actions"><button className="secondary-button" onClick={() => exportStudentsExcel(filteredStudents, 'student-checkpoint-report')}><Download size={16} />Excel</button><button className="secondary-button" onClick={() => exportStudentsPdf(filteredStudents, 'Student checkpoint report', 'student-checkpoint-report')}><FileText size={16} />PDF</button></div></header><section className="filters"><div className="input-wrap"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search registration ID, name, or mobile" /></div><select aria-label="Filter by hostel" value={hostel} onChange={(event) => setHostel(event.target.value)}><option value="">All hostels</option>{hostels.map((item) => <option key={item}>{item}</option>)}</select><select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)}><option value="">All statuses</option><option value="CURRENTLY_CHECKED_OUT">Currently checked out — hostel or venue</option>{statuses.map((item) => <option key={item} value={item}>{item.replaceAll('_', ' ')}</option>)}</select></section>{error && <p className="form-error">{error}</p>}<section className="panel table-wrap"><table className="students-table"><thead><tr>{['S.N.', 'Registration ID', 'Name', 'Mobile', 'Hostel', 'Venue', 'Current Status'].map((heading) => <th key={heading}>{heading}</th>)}</tr></thead><tbody>{loading ? <tr><td className="table-empty" colSpan="7">Loading students…</td></tr> : filteredStudents.length === 0 ? <tr><td className="table-empty" colSpan="7">No matching student records found.</td></tr> : filteredStudents.map((student, index) => <tr key={student.id}><td>{index + 1}</td><td>{student.registrationId}</td><td>{student.name}</td><td>{student.mobile}</td><td>{student.hostel}</td><td>{student.venue || '—'}</td><td><span className={studentStatusClass(student)}>{studentStatusLabel(student)}</span></td></tr>)}</tbody></table></section></>
}
