// Ticket values shared by the pages (same names as the backend enums)
export const TICKET_STATUSES = [
  { id: 'Open', name: 'Open' },
  { id: 'InProgress', name: 'In progress' },
  { id: 'Answered', name: 'Answered' },
  { id: 'Closed', name: 'Closed' },
]

export const statusLabel = (status) => TICKET_STATUSES.find((s) => s.id === status)?.name ?? status

export const KB_STATUSES = [
  { id: 'Active', name: 'Active' },
  { id: 'Archived', name: 'Archived' },
]

export const MODEL_TYPES = [
  { id: 'Category', name: 'Category' },
  { id: 'Urgency', name: 'Urgency' },
  { id: 'Answer', name: 'Answer' },
]

// History event names for people
export const EVENT_LABELS = {
  Created: 'Ticket submitted',
  Classified: 'Classified by AI',
  Assigned: 'Assigned',
  StatusChange: 'Status changed',
  CategoryCorrected: 'Category corrected',
  UrgencyCorrected: 'Priority corrected',
  Reassigned: 'Moved to another team',
}

// Attachments accepted by the backend (Storage:AllowedExtensions)
export const ACCEPTED_FILES = '.png,.jpg,.jpeg,.gif,.pdf,.doc,.docx,.txt'
export const MAX_FILE_MB = 10
export const MAX_FILES = 5
