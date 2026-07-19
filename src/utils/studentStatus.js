import { ROLE_LABELS } from '../constants/roles'

const statusLabels = {
  REGISTERED: 'Registered',
  CHECK_OUT: 'Hostel Check Out',
  CHECK_IN: 'Hostel Check In',
  CHECKED_OUT: 'Hostel Check Out',
  CHECKED_IN: 'Hostel Check In',
  HOSTEL_DEPARTED: 'Hostel Departure',
  SECURITY_PASSED: 'Passed Security',
  SB_ENTRANCE_PASSED: 'Passed SB Entrance',
  AT_VENUE: 'At Venue',
  VENUE_DEPARTED: 'Left Venue',
  HOSTEL_RETURNED: 'Returned Hostel',
  ATTENTION: 'Attention Required',
  SECURITY_CHECKED_IN: 'Security Check In',
  SECURITY_CHECKED_OUT: 'Security Check Out',
  SB_ENTRANCE_CHECKED_IN: 'SB Entrance Check In',
  SB_ENTRANCE_CHECKED_OUT: 'SB Entrance Check Out',
  VENUE_301_CHECKED_IN: 'Venue 301 Check In',
  VENUE_301_CHECKED_OUT: 'Venue 301 Check Out',
  VENUE_501_CHECKED_IN: 'Venue 501 Check In',
  VENUE_501_CHECKED_OUT: 'Venue 501 Check Out',
}

export function studentStatusLabel(student) {
  const status = student?.currentStatus || 'REGISTERED'
  if (status === 'CHECKED_OUT' && student.checkOut?.userRole) return `${ROLE_LABELS[student.checkOut.userRole] || student.hostel || 'Hostel'} Check Out`
  if (status === 'CHECKED_IN' && student.checkIn?.userRole) return `${ROLE_LABELS[student.checkIn.userRole] || student.hostel || 'Hostel'} Check In`
  return statusLabels[status] || String(status).replaceAll('_', ' ')
}

export function studentStatusClass(student) {
  const status = student?.currentStatus || 'REGISTERED'
  if (['CHECKED_OUT', 'CHECK_OUT'].includes(status)) return 'badge badge-out'
  if (['CHECKED_IN', 'CHECK_IN'].includes(status)) return 'badge badge-in'
  if (status === 'ATTENTION') return 'badge badge-attention'
  return 'badge badge-neutral'
}
