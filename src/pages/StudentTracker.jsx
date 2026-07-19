import { useState } from 'react'
import SearchStudent from '../components/SearchStudent'
import StudentCard from '../components/StudentCard'
import useStudents from '../hooks/useStudents'

const checkpoints = [
  ['Hostel Departure', 'hostelDeparture'], ['Security Check In', 'securityCheckIn'], ['SB Entrance Check In', 'sbEntranceCheckIn'], ['Venue Check In', 'venueCheckIn'], ['Venue Check Out', 'venueCheckOut'], ['SB Entrance Check Out', 'sbEntranceCheckOut'], ['Security Check Out', 'securityCheckOut'], ['Hostel Return', 'hostelReturn'],
]
const displayTimestamp = (timestamp) => timestamp?.toDate ? timestamp.toDate().toLocaleString() : timestamp ? new Date(timestamp).toLocaleString() : null

export default function StudentTracker() {
  const { students, loading, error } = useStudents()
  const [searched, setSearched] = useState(false)
  const [results, setResults] = useState([])
  const student = results[0] ? students.find((item) => item.id === results[0].id) || results[0] : null
  return <div className="tracker-layout"><header className="page-header"><div><p className="eyebrow">Movement visibility</p><h1>Student tracker</h1><p>Follow hostel, security, entrance, and venue check-in/check-out records in real time.</p></div></header><SearchStudent students={students} loading={loading} label="Find a registered student" onSearch={(_, matches) => { setSearched(true); setResults(matches) }} />{error && <p className="form-error">{error}</p>}{searched && !student && <div className="empty-state tracker-result">No student found for that search.</div>}{student && <><StudentCard student={student} />{results.length > 1 && <p className="search-help">Showing the first of {results.length} matching students. Search by registration number for an exact result.</p>}<section className="panel tracker-timeline-card"><div className="timeline-heading"><div><p className="eyebrow">Live movement record</p><h2>Student journey</h2></div><span>{checkpoints.filter(([, key]) => student.checkpoints?.[key]?.timestamp).length} / {checkpoints.length} checkpoints</span></div><div className="timeline">{checkpoints.map(([label, key], index) => { const checkpoint = student.checkpoints?.[key]; const timestamp = displayTimestamp(checkpoint?.timestamp); return <div className={`timeline-item ${timestamp ? 'completed' : 'pending'}`} key={key}><div className="timeline-marker">{timestamp ? '✓' : index + 1}</div><div className="timeline-content"><h3>{label}</h3><p>{timestamp ? `Completed ${timestamp}` : 'Awaiting this checkpoint'}</p>{timestamp && <small>{checkpoint?.userName ? `Recorded by ${checkpoint.userName}` : 'Recorded by desk staff'}</small>}</div></div> })}</div></section></>}</div>
}
