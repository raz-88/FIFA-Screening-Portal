import { useMemo, useState } from 'react'
import { Download, FileText, Search } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { ROLE_LABELS } from '../constants/roles'
import { isHostelDeskRole } from '../constants/hostels'
import { checkpointAction, checkpointDeskName } from '../constants/checkpoints'
import SearchStudent from '../components/SearchStudent'
import StudentCard from '../components/StudentCard'
import useStudents from '../hooks/useStudents'
import { recordStudentAttendance } from '../services/studentService'
import { studentStatusClass, studentStatusLabel } from '../utils/studentStatus'
import { exportStudentsExcel, exportStudentsPdf } from '../utils/studentExports'

const completed = (student, action) => Boolean(action && student.checkpoints?.[action.key]?.timestamp)
const formatEvent = (record) => record?.timestamp?.toDate ? `${record.userName || 'Unknown user'} · ${record.timestamp.toDate().toLocaleString()}` : record?.userName ? `${record.userName} · timestamp pending` : 'Not recorded'

export default function DeskDashboard() {
  const { userRole, currentUser } = useAuth()
  const hostelDesk = isHostelDeskRole(userRole)
  const checkInAction = checkpointAction(userRole, 'CHECK_IN')
  const checkOutAction = checkpointAction(userRole, 'CHECK_OUT')
  const { students, loading, error } = useStudents(hostelDesk ? userRole : '')
  const [searched, setSearched] = useState(false)
  const [results, setResults] = useState([])
  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState('')
  const [reportSearch, setReportSearch] = useState('')
  const [reportStatus, setReportStatus] = useState('')
  const student = results[0] ? students.find((item) => item.id === results[0].id) || results[0] : null
  const orderedStudents = useMemo(() => [...students].sort((first, second) => String(first.name || '').localeCompare(String(second.name || ''))), [students])
  const reportStudents = useMemo(() => students.filter((item) => {
    const matchesSearch = [item.name, item.registrationId, item.mobile].some((value) => String(value || '').toLowerCase().includes(reportSearch.trim().toLowerCase()))
    const matchesStatus = !reportStatus || (reportStatus === 'CHECKED_IN' ? completed(item, checkInAction) : reportStatus === 'CHECKED_OUT' ? completed(item, checkOutAction) : !completed(item, checkInAction) && !completed(item, checkOutAction))
    return matchesSearch && matchesStatus
  }).sort((first, second) => String(first.name || '').localeCompare(String(second.name || ''))), [students, reportSearch, reportStatus, checkInAction, checkOutAction])
  const firstIsCheckIn = checkInAction?.firstEvent === 'CHECK_IN'
  const canCheckIn = student && checkInAction && !completed(student, checkInAction) && (firstIsCheckIn || completed(student, checkOutAction))
  const canCheckOut = student && checkOutAction && !completed(student, checkOutAction) && (!firstIsCheckIn || completed(student, checkInAction))
  const handleSearch = (_, matches) => { setSearched(true); setResults(matches); setActionError('') }
  const record = async (event) => {
    if (!student || !checkpointAction(userRole, event)) return
    setSaving(true)
    setActionError('')
    try {
      await recordStudentAttendance(student, event, { uid: currentUser.uid, name: currentUser.displayName || currentUser.email || 'Unknown user', role: userRole })
    } catch (attendanceError) {
      setActionError(attendanceError.message || 'Unable to record attendance. Please try again.')
    } finally {
      setSaving(false)
    }
  }
  const deskName = checkpointDeskName(userRole)
  return <><header className="page-header"><div><p className="eyebrow">Operational desk</p><h1>{ROLE_LABELS[userRole] || 'Assigned desk'}</h1><p>{hostelDesk ? `Only ${ROLE_LABELS[userRole]} students can be checked in or out at this desk.` : `${deskName} staff can record student check-in and check-out at this checkpoint.`}</p></div></header>{(error || actionError) && <p className="form-error">{error || actionError}</p>}<section className="stats-grid"><article className="stat-card accent"><span>Students available</span><strong>{loading ? '—' : students.length}</strong></article><article className="stat-card"><span>{checkInAction?.label || 'Check In'}</span><strong>{loading ? '—' : students.filter((item) => completed(item, checkInAction)).length}</strong></article><article className="stat-card"><span>{checkOutAction?.label || 'Check Out'}</span><strong>{loading ? '—' : students.filter((item) => completed(item, checkOutAction)).length}</strong></article></section><section className="dashboard-grid"><div className="panel"><h2>Student search</h2><SearchStudent students={students} loading={loading} onSearch={handleSearch} />{searched && !student && <div className="empty-state desk-result">No matching student is available for this desk.</div>}{student && <div className="desk-result"><StudentCard student={student} />{results.length > 1 && <p className="search-help">Showing the first of {results.length} matching students.</p>}<div className="attendance-actions"><button className="primary-button" type="button" disabled={saving || !canCheckIn} onClick={() => record('CHECK_IN')}>{saving ? 'Saving…' : checkInAction?.label || 'Check in'}</button><button className="secondary-button" type="button" disabled={saving || !canCheckOut} onClick={() => record('CHECK_OUT')}>{saving ? 'Saving…' : checkOutAction?.label || 'Check out'}</button></div></div>}</div><div className="panel"><h2>Checkpoint record</h2>{student ? <div className="status-list"><div className="attendance-record"><strong>Current status</strong><span className={studentStatusClass(student)}>{studentStatusLabel(student)}</span></div><div className="attendance-record"><strong>{checkInAction?.label || 'Check In'}</strong><span>{formatEvent(student.checkpoints?.[checkInAction?.key])}</span></div><div className="attendance-record"><strong>{checkOutAction?.label || 'Check Out'}</strong><span>{formatEvent(student.checkpoints?.[checkOutAction?.key])}</span></div></div> : <div className="empty-state">Search for a student to view their checkpoint record.</div>}</div></section>{hostelDesk && <section className="panel table-wrap desk-students"><div className="section-intro"><div><h2>{ROLE_LABELS[userRole]} students</h2><p>{students.length} student{students.length === 1 ? '' : 's'} assigned to this hostel desk.</p></div></div><table className="students-table"><thead><tr>{['S.N.', 'Registration ID', 'Name', 'Mobile', 'Current Status'].map((heading) => <th key={heading}>{heading}</th>)}</tr></thead><tbody>{loading ? <tr><td className="table-empty" colSpan="5">Loading students…</td></tr> : orderedStudents.length === 0 ? <tr><td className="table-empty" colSpan="5">No students are mapped to this hostel yet.</td></tr> : orderedStudents.map((item, index) => <tr key={item.id}><td>{index + 1}</td><td>{item.registrationId}</td><td>{item.name}</td><td>{item.mobile}</td><td><span className={studentStatusClass(item)}>{studentStatusLabel(item)}</span></td></tr>)}</tbody></table></section>}{!hostelDesk && <section className="panel desk-student-list checkpoint-report"><div className="section-intro"><div><h2>{deskName} student status</h2><p>Filter checkpoint records and export the displayed student list.</p></div><div className="export-actions"><button className="secondary-button" onClick={() => exportStudentsExcel(reportStudents, `${userRole.toLowerCase()}-checkpoint-report`)}><Download size={16} />Excel</button><button className="secondary-button" onClick={() => exportStudentsPdf(reportStudents, `${deskName} checkpoint report`, `${userRole.toLowerCase()}-checkpoint-report`)}><FileText size={16} />PDF</button></div></div><div className="list-toolbar"><div className="input-wrap"><Search size={18} /><input value={reportSearch} onChange={(event) => setReportSearch(event.target.value)} placeholder="Search checkpoint students" /></div><label className="status-filter">Checkpoint status<select value={reportStatus} onChange={(event) => setReportStatus(event.target.value)}><option value="">All students</option><option value="REGISTERED">Not processed</option><option value="CHECKED_IN">Checked in</option><option value="CHECKED_OUT">Checked out</option></select></label></div><div className="table-wrap"><table className="students-table"><thead><tr>{['S.N.', 'Registration ID', 'Name', 'Hostel', 'Current Status'].map((heading) => <th key={heading}>{heading}</th>)}</tr></thead><tbody>{loading ? <tr><td className="table-empty" colSpan="5">Loading students…</td></tr> : reportStudents.length === 0 ? <tr><td className="table-empty" colSpan="5">No students match your filter.</td></tr> : reportStudents.map((item, index) => <tr key={item.id}><td>{index + 1}</td><td>{item.registrationId}</td><td>{item.name}</td><td>{item.hostel}</td><td><span className={studentStatusClass(item)}>{studentStatusLabel(item)}</span></td></tr>)}</tbody></table></div></section>}</>
}
