import { useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { ROLE_LABELS } from '../constants/roles'
import { isHostelDeskRole } from '../constants/hostels'
import { checkpointAction, checkpointDeskName } from '../constants/checkpoints'
import SearchStudent from '../components/SearchStudent'
import StudentCard from '../components/StudentCard'
import useStudents from '../hooks/useStudents'
import { recordStudentAttendance } from '../services/studentService'
import { studentStatusClass, studentStatusLabel } from '../utils/studentStatus'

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
  const student = results[0] ? students.find((item) => item.id === results[0].id) || results[0] : null
  const orderedStudents = useMemo(() => [...students].sort((first, second) => String(first.name || '').localeCompare(String(second.name || ''))), [students])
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
  return <><header className="page-header"><div><p className="eyebrow">Operational desk</p><h1>{ROLE_LABELS[userRole] || 'Assigned desk'}</h1><p>{hostelDesk ? `Only ${ROLE_LABELS[userRole]} students can be checked in or out at this desk.` : `${deskName} staff can record student check-in and check-out at this checkpoint.`}</p></div></header>{(error || actionError) && <p className="form-error">{error || actionError}</p>}<section className="stats-grid"><article className="stat-card accent"><span>Students available</span><strong>{loading ? '—' : students.length}</strong></article><article className="stat-card"><span>{checkInAction?.label || 'Check In'}</span><strong>{loading ? '—' : students.filter((item) => completed(item, checkInAction)).length}</strong></article><article className="stat-card"><span>{checkOutAction?.label || 'Check Out'}</span><strong>{loading ? '—' : students.filter((item) => completed(item, checkOutAction)).length}</strong></article></section><section className="dashboard-grid"><div className="panel"><h2>Student search</h2><SearchStudent students={students} loading={loading} onSearch={handleSearch} />{searched && !student && <div className="empty-state desk-result">No matching student is available for this desk.</div>}{student && <div className="desk-result"><StudentCard student={student} />{results.length > 1 && <p className="search-help">Showing the first of {results.length} matching students.</p>}<div className="attendance-actions"><button className="primary-button" type="button" disabled={saving || !canCheckIn} onClick={() => record('CHECK_IN')}>{saving ? 'Saving…' : checkInAction?.label || 'Check in'}</button><button className="secondary-button" type="button" disabled={saving || !canCheckOut} onClick={() => record('CHECK_OUT')}>{saving ? 'Saving…' : checkOutAction?.label || 'Check out'}</button></div></div>}</div><div className="panel"><h2>Checkpoint record</h2>{student ? <div className="status-list"><div className="attendance-record"><strong>Current status</strong><span className={studentStatusClass(student)}>{studentStatusLabel(student)}</span></div><div className="attendance-record"><strong>{checkInAction?.label || 'Check In'}</strong><span>{formatEvent(student.checkpoints?.[checkInAction?.key])}</span></div><div className="attendance-record"><strong>{checkOutAction?.label || 'Check Out'}</strong><span>{formatEvent(student.checkpoints?.[checkOutAction?.key])}</span></div></div> : <div className="empty-state">Search for a student to view their checkpoint record.</div>}</div></section>{hostelDesk && <section className="panel table-wrap desk-students"><div className="section-intro"><div><h2>{ROLE_LABELS[userRole]} students</h2><p>{students.length} student{students.length === 1 ? '' : 's'} assigned to this hostel desk.</p></div></div><table className="students-table"><thead><tr>{['S.N.', 'Registration ID', 'Name', 'Mobile', 'Current Status'].map((heading) => <th key={heading}>{heading}</th>)}</tr></thead><tbody>{loading ? <tr><td className="table-empty" colSpan="5">Loading students…</td></tr> : orderedStudents.length === 0 ? <tr><td className="table-empty" colSpan="5">No students are mapped to this hostel yet.</td></tr> : orderedStudents.map((item, index) => <tr key={item.id}><td>{index + 1}</td><td>{item.registrationId}</td><td>{item.name}</td><td>{item.mobile}</td><td><span className={studentStatusClass(item)}>{studentStatusLabel(item)}</span></td></tr>)}</tbody></table></section>}</>
}
