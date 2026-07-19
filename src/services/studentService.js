import { addDoc, collection, doc, getDocs, onSnapshot, query, serverTimestamp, updateDoc, where, writeBatch } from 'firebase/firestore'
import { roleForHostel } from '../constants/hostels'
import { checkpointAction } from '../constants/checkpoints'
import { db } from '../firebase/firebase'
const students = collection(db, 'students')
export async function getStudentByRegistrationId(registrationId) { const result = await getDocs(query(students, where('registrationId', '==', registrationId))); return result.empty ? null : { id: result.docs[0].id, ...result.docs[0].data() } }
export async function getStudents() { const result = await getDocs(students); return result.docs.map((item) => ({ id: item.id, ...item.data() })) }
export function subscribeToStudents(onChange, onError, hostelRole = '') { const source = hostelRole ? query(students, where('hostelRole', '==', hostelRole)) : students; return onSnapshot(source, (snapshot) => onChange(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))), onError) }
export async function createStudent(student) { return addDoc(students, student) }
export async function updateStudent(studentId, updates) { return updateDoc(doc(db, 'students', studentId), updates) }
export async function recordStudentAttendance(student, event, user) {
  const studentRef = doc(db, 'students', student.id)
  const action = checkpointAction(user.role, event)
  if (!action) throw new Error('This desk is not configured for check-in or check-out.')
  const batch = writeBatch(db)
  const audit = { event, checkpoint: action.label, timestamp: serverTimestamp(), userId: user.uid, userName: user.name, userRole: user.role }
  const updates = { [`checkpoints.${action.key}`]: audit, currentStatus: action.status, lastAttendanceEvent: event }
  if (action.summaryField) updates[action.summaryField] = audit
  batch.update(studentRef, updates)
  batch.set(doc(collection(studentRef, 'attendanceLogs')), audit)
  await batch.commit()
}
export async function recordBulkStudentAttendance(studentRows, event, user) {
  const action = checkpointAction(user.role, event)
  if (!action) throw new Error('This desk is not configured for bulk attendance.')
  const commits = []
  let batch = writeBatch(db)
  let operations = 0
  for (const student of studentRows) {
    const studentRef = doc(db, 'students', student.id)
    const audit = { event, checkpoint: action.label, timestamp: serverTimestamp(), userId: user.uid, userName: user.name, userRole: user.role }
    const updates = { [`checkpoints.${action.key}`]: audit, currentStatus: action.status, lastAttendanceEvent: event }
    if (action.summaryField) updates[action.summaryField] = audit
    batch.update(studentRef, updates)
    batch.set(doc(collection(studentRef, 'attendanceLogs')), audit)
    operations += 2
    if (operations >= 498) {
      commits.push(batch.commit())
      batch = writeBatch(db)
      operations = 0
    }
  }
  if (operations) commits.push(batch.commit())
  await Promise.all(commits)
}
export const studentModel = { registrationId: '', name: '', mobile: '', hostel: '', venue: '', route: [], checkpoints: { hostelDeparture: null, securityCheckIn: null, securityCheckOut: null, sbEntranceCheckIn: null, sbEntranceCheckOut: null, venueCheckIn: null, venueCheckOut: null, hostelReturn: null }, currentStatus: 'REGISTERED' }
export async function importStudents(studentRows) {
  const existing = await getDocs(students)
  const existingByRegistration = new Map(existing.docs.map((item) => [String(item.data().registrationId), item.ref]))
  const batches = []
  let batch = writeBatch(db)
  let operations = 0
  let created = 0
  let updated = 0
  for (const row of studentRows) {
    const existingRef = existingByRegistration.get(row.registrationId)
    const ref = existingRef || doc(students, row.registrationId)
    const data = { ...row, hostelRole: roleForHostel(row.hostel) }
    const studentData = existingRef ? data : { ...studentModel, ...data }
    batch.set(ref, studentData, { merge: Boolean(existingRef) })
    if (existingRef) updated += 1
    else created += 1
    operations += 1
    if (operations === 500) {
      batches.push(batch.commit())
      batch = writeBatch(db)
      operations = 0
    }
  }
  if (operations) batches.push(batch.commit())
  await Promise.all(batches)
  return { created, updated }
}
