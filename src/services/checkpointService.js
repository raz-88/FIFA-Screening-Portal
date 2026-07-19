// Movement writes are intentionally deferred until route validation and audit rules are approved.
const notImplemented = (checkpoint) => { throw new Error(`${checkpoint} is not enabled yet. Route validation and audit requirements must be finalized first.`) }
export const markHostelDeparture = () => notImplemented('Hostel departure')
export const markSecurity = () => notImplemented('Security checkpoint')
export const markSBEntrance = () => notImplemented('SB Entrance checkpoint')
export const markVenueArrival = () => notImplemented('Venue arrival')
export const markVenueDeparture = () => notImplemented('Venue departure')
export const markHostelReturn = () => notImplemented('Hostel return')
export const checkpointRecordModel = { completed: false, timestamp: null, markedBy: null, checkpoint: '', location: '' }
