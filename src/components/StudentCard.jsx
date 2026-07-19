import { studentStatusClass, studentStatusLabel } from '../utils/studentStatus'

export default function StudentCard({ student }) {
  if (!student) return null
  return <article className="panel"><h2>{student.name}</h2><p>{student.registrationId} · {student.mobile}</p><div className="status-row"><span>{student.hostel || 'Hostel not assigned'}</span><span className={studentStatusClass(student)}>{studentStatusLabel(student)}</span></div></article>
}
