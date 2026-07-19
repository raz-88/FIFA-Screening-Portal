import { ROLES } from './roles'

export const HOSTEL_DESK_ROLES = [ROLES.SBH, ROLES.NBH, ROLES.SQ, ROLES.VS]

export function roleForHostel(hostel) {
  const value = String(hostel || '').toLowerCase()
  if (value.includes('north') || value.includes('nbh')) return ROLES.NBH
  if (value.includes('south') || value.includes('sbh')) return ROLES.SBH
  if (value.includes('staff') || value.includes('quarter') || value.includes('sq')) return ROLES.SQ
  if (value.includes('vinay') || value.includes('vs')) return ROLES.VS
  return ''
}

export const isHostelDeskRole = (role) => HOSTEL_DESK_ROLES.includes(role)
