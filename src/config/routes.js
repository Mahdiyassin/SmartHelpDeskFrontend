// Every route path of the app in one place (links, redirects and the router use these)
export const ROUTES = {
  home: '/',
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  // These two paths are used in the backend emails (ClientApp section): keep them in sync
  resetPassword: '/reset-password',
  acceptInvitation: '/accept-invitation',
  profile: '/profile',
  users: '/users',
  masterData: '/master-data',
  teams: '/master-data/teams',
  categories: '/master-data/categories',
  priorities: '/master-data/priorities',
  slaPolicies: '/master-data/sla-policies',
  // Student tickets ("/tickets/:id" is also the link in the backend emails: ClientApp TicketPath)
  myTickets: '/tickets',
  newTicket: '/tickets/new',
  ticketSubmitted: '/tickets/:id/submitted',
  ticket: '/tickets/:id',
  // Support staff
  queue: '/queue',
  queueTicket: '/queue/:id',
  knowledgeBase: '/knowledge-base',
  analytics: '/analytics',
  forbidden: '/forbidden',
}

export const ticketPath = (id) => `/tickets/${id}`
export const ticketSubmittedPath = (id) => `/tickets/${id}/submitted`
export const queueTicketPath = (id) => `/queue/${id}`

// Backend API endpoints
export const API = {
  auth: {
    login: '/api/auth/login',
    register: '/api/auth/register',
    forgotPassword: '/api/auth/forgot-password',
    resetPassword: '/api/auth/reset-password',
    invitation: '/api/auth/invitation',
    acceptInvitation: '/api/auth/accept-invitation',
  },
  profile: '/api/profile',
  users: {
    list: '/api/users',
    byId: (id) => `/api/users/${id}`,
    invite: '/api/users/invite',
    resendInvitation: (id) => `/api/users/${id}/resend-invitation`,
    activate: (id) => `/api/users/${id}/activate`,
    deactivate: (id) => `/api/users/${id}/deactivate`,
    unlock: (id) => `/api/users/${id}/unlock`,
  },
  // Master data: same endpoints for each resource (list, lookup, by id, create, update, delete)
  teams: '/api/teams',
  categories: '/api/categories',
  priorities: '/api/urgencies', // ERD name: Urgency
  slaPolicies: '/api/sla-policies',
  tickets: {
    list: '/api/tickets',
    byId: (id) => `/api/tickets/${id}`,
    messages: (id) => `/api/tickets/${id}/messages`,
    attachments: (id) => `/api/tickets/${id}/attachments`,
    resolve: (id) => `/api/tickets/${id}/resolve`,
  },
  agent: {
    queue: '/api/agent/queue',
    agents: '/api/agent/agents',
    ticket: (id) => `/api/agent/tickets/${id}`,
    claim: (id) => `/api/agent/tickets/${id}/claim`,
    reply: (id) => `/api/agent/tickets/${id}/reply`,
    category: (id) => `/api/agent/tickets/${id}/category`,
    urgency: (id) => `/api/agent/tickets/${id}/urgency`,
    reassign: (id) => `/api/agent/tickets/${id}/reassign`,
    close: (id) => `/api/agent/tickets/${id}/close`,
    suggestion: (id) => `/api/agent/tickets/${id}/suggestion`,
    feedback: (id, suggestionId) => `/api/agent/tickets/${id}/suggestions/${suggestionId}/feedback`,
  },
  attachment: (id) => `/api/attachments/${id}`,
  kbArticles: '/api/kb/articles',
  modelRuns: '/api/model-runs',
  analytics: {
    summary: '/api/analytics/summary',
    models: '/api/analytics/models',
  },
}
