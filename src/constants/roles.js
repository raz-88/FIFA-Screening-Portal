export const ROLES = { ADMIN: 'ADMIN', SBH: 'SBH', NBH: 'NBH', SQ: 'SQ', VS: 'VS', SECURITY: 'SECURITY', SB_ENTRANCE: 'SB_ENTRANCE', VENUE_301: 'VENUE_301', VENUE_501: 'VENUE_501' }

export const ROLE_LABELS = { [ROLES.ADMIN]: 'Administrator', [ROLES.SBH]: 'South Block Hostel', [ROLES.NBH]: 'North Block Hostel', [ROLES.SQ]: 'Staff Quarters', [ROLES.VS]: 'Vinay Sadan', [ROLES.SECURITY]: 'Security Gate', [ROLES.SB_ENTRANCE]: 'SB Entrance', [ROLES.VENUE_301]: 'Venue 301', [ROLES.VENUE_501]: 'Venue 501' }

export const OPERATIONAL_ROLES = Object.values(ROLES).filter((role) => role !== ROLES.ADMIN)
