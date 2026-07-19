import { ROLES, ROLE_LABELS } from './roles'
import { isHostelDeskRole } from './hostels'

const checkpointRoles = {
  [ROLES.SECURITY]: { name: 'Security', inKey: 'securityCheckIn', outKey: 'securityCheckOut', inStatus: 'SECURITY_CHECKED_IN', outStatus: 'SECURITY_CHECKED_OUT' },
  [ROLES.SB_ENTRANCE]: { name: 'SB Entrance', inKey: 'sbEntranceCheckIn', outKey: 'sbEntranceCheckOut', inStatus: 'SB_ENTRANCE_CHECKED_IN', outStatus: 'SB_ENTRANCE_CHECKED_OUT' },
  [ROLES.VENUE_301]: { name: 'Venue 301', inKey: 'venueCheckIn', outKey: 'venueCheckOut', inStatus: 'VENUE_301_CHECKED_IN', outStatus: 'VENUE_301_CHECKED_OUT' },
  [ROLES.VENUE_501]: { name: 'Venue 501', inKey: 'venueCheckIn', outKey: 'venueCheckOut', inStatus: 'VENUE_501_CHECKED_IN', outStatus: 'VENUE_501_CHECKED_OUT' },
}

export function checkpointAction(role, event) {
  if (isHostelDeskRole(role)) return event === 'CHECK_OUT'
    ? { key: 'hostelDeparture', label: 'Hostel Check Out', status: 'CHECKED_OUT', firstEvent: 'CHECK_OUT', summaryField: 'checkOut' }
    : { key: 'hostelReturn', label: 'Hostel Check In', status: 'CHECKED_IN', firstEvent: 'CHECK_OUT', summaryField: 'checkIn' }
  const point = checkpointRoles[role]
  if (!point) return null
  return event === 'CHECK_IN'
    ? { key: point.inKey, label: `${point.name} Check In`, status: point.inStatus, firstEvent: 'CHECK_IN' }
    : { key: point.outKey, label: `${point.name} Check Out`, status: point.outStatus, firstEvent: 'CHECK_IN' }
}

export function checkpointDeskName(role) { return checkpointRoles[role]?.name || ROLE_LABELS[role] || 'Checkpoint' }
