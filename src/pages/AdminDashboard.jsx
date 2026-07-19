import useStudents from '../hooks/useStudents'

const hasCheckpoint = (student, checkpoint) => Boolean(student.checkpoints?.[checkpoint]?.timestamp)
const isCurrentlyOut = (student) => ['CHECKED_OUT', 'CHECK_OUT'].includes(student.currentStatus)
const isCheckedIn = (student) => ['CHECKED_IN', 'CHECK_IN'].includes(student.currentStatus)
const statusMetrics = [
  ['Total Registered', (student) => Boolean(student.registrationId)],
  ['Departed Hostel', (student) => hasCheckpoint(student, 'hostelDeparture') || Boolean(student.checkOut?.timestamp)],
  ['Security Check In', (student) => hasCheckpoint(student, 'securityCheckIn')],
  ['Security Check Out', (student) => hasCheckpoint(student, 'securityCheckOut')],
  ['SB Entrance Check In', (student) => hasCheckpoint(student, 'sbEntranceCheckIn')],
  ['SB Entrance Check Out', (student) => hasCheckpoint(student, 'sbEntranceCheckOut')],
  ['Venue Check In', (student) => hasCheckpoint(student, 'venueCheckIn')],
  ['Venue Check Out', (student) => hasCheckpoint(student, 'venueCheckOut')],
  ['Returned Hostel', (student) => hasCheckpoint(student, 'hostelReturn') || Boolean(student.checkIn?.timestamp)],
]

export default function AdminDashboard() {
  const { students, loading, error } = useStudents()
  const hostels = [...new Set(students.map((student) => student.hostel).filter(Boolean))].sort()
  const attention = students.filter((student) => student.currentStatus === 'ATTENTION')
  return <><header className="page-header"><div><p className="eyebrow">Admin overview</p><h1>Operations dashboard</h1><p>{loading ? 'Loading live student data…' : 'Live totals update as desks check students in and out.'}</p></div></header>{error && <p className="form-error">{error}</p>}<section className="stats-grid">{statusMetrics.map(([label, predicate], index) => <article className={`stat-card ${index === 0 ? 'accent' : ''}`} key={label}><span>{label}</span><strong>{students.filter(predicate).length}</strong></article>)}</section><section className="panel table-wrap hostel-status-table"><h2>Hostel-wise status</h2><table className="students-table"><thead><tr>{['S.N.', 'Hostel', 'Registered', 'Checked Out', 'Checked In', 'Currently Out'].map((heading) => <th key={heading}>{heading}</th>)}</tr></thead><tbody>{hostels.length ? hostels.map((hostel, index) => { const records = students.filter((student) => student.hostel === hostel); return <tr key={hostel}><td>{index + 1}</td><td>{hostel}</td><td>{records.length}</td><td>{records.filter((student) => hasCheckpoint(student, 'hostelDeparture') || Boolean(student.checkOut?.timestamp)).length}</td><td>{records.filter((student) => hasCheckpoint(student, 'hostelReturn') || Boolean(student.checkIn?.timestamp)).length}</td><td><span className="badge">{records.filter(isCurrentlyOut).length}</span></td></tr> }) : <tr><td className="table-empty" colSpan="6">No hostel data has been imported yet.</td></tr>}</tbody></table></section><section className="dashboard-grid"><div className="panel"><h2>Checkpoint status</h2><div className="status-list">{statusMetrics.slice(1).map(([label, predicate]) => <div className="status-row" key={label}><span>{label}</span><span className="badge">{students.filter(predicate).length} completed</span></div>)}</div></div><div className="panel"><h2>Students requiring attention</h2>{attention.length ? <div className="status-list">{attention.slice(0, 6).map((student) => <div className="status-row" key={student.id}><span>{student.name} <small>({student.registrationId})</small></span><span className="badge">Attention</span></div>)}</div> : <div className="empty-state">No students currently require attention.</div>}</div><div className="panel"><h2>Attendance totals</h2><div className="status-list"><div className="status-row"><span>Currently checked out</span><span className="badge">{students.filter(isCurrentlyOut).length}</span></div><div className="status-row"><span>Currently checked in</span><span className="badge">{students.filter(isCheckedIn).length}</span></div></div></div></section></>
}
