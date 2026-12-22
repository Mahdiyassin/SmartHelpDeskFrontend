// Demo mode (VITE_USE_MOCKS=true): an in-browser stand-in for the backend API.
// It answers the same routes, with the same JSON shapes and the same errors (ProblemDetails with "code"),
// for the student and agent journeys. Data is kept in this browser's localStorage (key below) so it
// survives reloads and sign-outs; resetDemoData() (link on the sign-in page) restores the sample data.
import { AxiosError } from 'axios'
import { AI_ENABLED, DEMO_PASSWORD, SLA_HOURS, articles, categories, seedTickets, teams, urgencies, users } from './mockData'

const LATENCY_MS = 350 // so loading states are visible in the demo
const MODEL = 'keyword-1.0 (demo)'
const now = () => new Date().toISOString()

// ---------- state ----------
const STORAGE_KEY = 'smarthelpdesk.demo'
const state = { tickets: [], nextTicketId: 1007, nextId: 1, suggestions: {} }
const seedUsers = users.map((u) => ({ ...u }))
const nextId = () => state.nextId++

const byId = (list, id) => list.find((x) => x.id === Number(id))
const userName = (id) => byId(users, id)?.fullName ?? null
const passageId = (articleId, index) => articleId * 100 + index
const findPassage = (id) => {
  const article = byId(articles, Math.floor(id / 100))
  const text = article?.passages[id % 100]
  return text ? { article, text } : null
}

function addEvent(ticket, type, actorId, oldValue, newValue, at = now()) {
  ticket.events.push({ id: nextId(), eventType: type, actorId, oldValue, newValue, createdAt: at })
}

function slaDue(ticket) {
  const level = byId(urgencies, ticket.urgencyId)?.level ?? 2
  return new Date(new Date(ticket.createdAt).getTime() + SLA_HOURS[level] * 3600 * 1000).toISOString()
}

function reset() {
  Object.assign(state, { nextTicketId: 1007, nextId: 1, suggestions: {} })
  users.splice(0, users.length, ...seedUsers.map((u) => ({ ...u })))
  state.tickets = seedTickets().map((t) => {
    const ticket = { ...t, attachments: [], messages: [], events: [] }
    t.messages.forEach((m) => ticket.messages.push({
      id: nextId(), senderId: m.senderId, body: m.body, citedPassageId: m.citedPassage ? passageId(...m.citedPassage) : null, createdAt: m.at,
    }))
    t.events.forEach(([type, actor, oldValue, newValue, h]) =>
      addEvent(ticket, type, actor, oldValue, newValue, new Date(Date.now() - h * 3600 * 1000).toISOString()))
    return ticket
  })
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, users }))
  } catch {
    // storage unavailable: the data stays in memory only
  }
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (saved?.tickets) {
      users.splice(0, users.length, ...saved.users)
      delete saved.users
      Object.assign(state, saved)
      return
    }
  } catch {
    // corrupted or unavailable storage: start from the sample data
  }
  reset()
}
load()

/** Restores the original sample data (used by the "Reset demo data" link). */
export function resetDemoData() {
  reset()
  save()
}

// ---------- errors ----------
class ApiProblem extends Error {
  constructor(status, title, code, errors) {
    super(title)
    this.body = { title, status, code, ...(errors && { errors }), traceId: 'demo-mode' }
  }
}
const fail = (status, title, code, errors) => { throw new ApiProblem(status, title, code, errors) }
const validation = (errors) => fail(400, 'One or more validation errors occurred.', 'validation_failed', errors)

// ---------- mapping (same shapes as the backend DTOs) ----------
function listItem(t) {
  const urgency = byId(urgencies, t.urgencyId)
  const sla = slaDue(t)
  return {
    id: t.id, subject: t.subject, status: t.status,
    categoryName: byId(categories, t.categoryId)?.name ?? null,
    urgencyName: urgency.name, urgencyLevel: urgency.level,
    teamName: byId(teams, t.teamId)?.name ?? null, agentName: userName(t.agentId), studentName: userName(t.studentId),
    needsTriage: t.needsTriage, slaDueAt: sla, isOverdue: t.status !== 'Closed' && new Date(sla) < new Date(),
    createdAt: t.createdAt, updatedAt: t.updatedAt,
  }
}

const lookup = (item) => (item ? { id: item.id, name: item.name ?? item.fullName } : null)

function details(t, forAgent) {
  const student = byId(users, t.studentId)
  const item = listItem(t)
  return {
    id: t.id, subject: t.subject, description: t.description, status: t.status,
    category: lookup(byId(categories, t.categoryId)), urgency: lookup(byId(urgencies, t.urgencyId)),
    team: lookup(byId(teams, t.teamId)), agent: lookup(byId(users, t.agentId)),
    student: { id: student.id, fullName: student.fullName, email: student.email, studentNumber: student.studentNumber },
    needsTriage: t.needsTriage, slaDueAt: item.slaDueAt, isOverdue: item.isOverdue,
    closedAt: t.status === 'Closed' ? t.updatedAt : null, createdAt: t.createdAt,
    attachments: t.attachments,
    messages: t.messages.map((m) => {
      // The knowledge base is internal: students never see the cited source
      const cited = forAgent && m.citedPassageId ? findPassage(m.citedPassageId) : null
      return {
        id: m.id, senderId: m.senderId, senderName: userName(m.senderId), isFromStudent: m.senderId === t.studentId, body: m.body,
        citedSource: cited && { passageId: m.citedPassageId, articleId: cited.article.id, articleTitle: cited.article.title, sourceUrl: cited.article.sourceUrl, text: cited.text },
        createdAt: m.createdAt,
      }
    }),
    history: [...t.events].reverse().map((e) => ({ id: e.id, eventType: e.eventType, actorName: userName(e.actorId), oldValue: e.oldValue, newValue: e.newValue, createdAt: e.createdAt })),
    predictions: forAgent && AI_ENABLED ? predictions(t) : [],
    suggestion: forAgent && AI_ENABLED && t.status !== 'Closed' ? suggestion(t) : null,
    aiEnabled: forAgent ? AI_ENABLED : false,
  }
}

function predictions(t) {
  const classified = t.events.find((e) => e.eventType === 'Classified')
  const confidence = Number(/\(([\d.]+)\)/.exec(classified?.newValue ?? '')?.[1] ?? 0.5)
  return [
    { id: t.id * 10 + 1, modelType: 'Category', modelVersion: MODEL, predictedCategory: classified?.newValue?.replace(/ \(.*/, '') ?? null, predictedUrgency: null, confidence, createdAt: t.createdAt },
    { id: t.id * 10 + 2, modelType: 'Urgency', modelVersion: MODEL, predictedCategory: null, predictedUrgency: byId(urgencies, t.urgencyId).name, confidence: 0.7, createdAt: t.createdAt },
  ]
}

// UC-09: best passages of the articles of the ticket's category (the real backend scores every passage)
function suggestion(t, refresh = false) {
  if (state.suggestions[t.id] && !refresh) return state.suggestions[t.id]
  const words = `${t.subject} ${t.description}`.toLowerCase()
  const items = articles
    .flatMap((a) => a.passages.map((text, i) => {
      const overlap = text.toLowerCase().split(/\W+/).filter((w) => w.length > 3 && words.includes(w)).length
      const score = Math.min(0.95, (a.categoryId === t.categoryId ? 0.45 : 0) + overlap * 0.06)
      return { score, passageId: passageId(a.id, i), passageText: text, articleId: a.id, articleTitle: a.title, sourceUrl: a.sourceUrl }
    }))
    .filter((x) => x.score >= 0.2)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x, i) => ({ rank: i + 1, ...x, score: Number(x.score.toFixed(2)) }))
  const student = byId(users, t.studentId)
  const best = items[0]
  state.suggestions[t.id] = {
    id: t.id * 100 + (refresh ? Math.floor(Math.random() * 90) + 10 : 1), modelVersion: MODEL, hasSuggestion: items.length > 0,
    draftReply: best ? `Hello ${student.fullName.split(' ')[0]},\n\nThank you for contacting the University Smart Helpdesk.\n\n${best.passageText}\n\nBest regards,` : null,
    items, feedback: null, createdAt: now(),
  }
  return state.suggestions[t.id]
}

// UC-05 (demo): keyword classifier
function classify(text) {
  const lower = text.toLowerCase()
  const scored = categories
    .map((c) => ({ c, hits: c.keywords.filter((k) => lower.includes(k)).length }))
    .sort((a, b) => b.hits - a.hits)[0]
  const urgent = /(urgent|exam|deadline|today|asap|blocked)/.test(lower)
  const urgency = urgencies[urgent ? 2 : 1]
  if (!scored || scored.hits === 0) return { category: null, confidence: 0.3, urgency }
  return { category: scored.c, confidence: Math.min(0.95, 0.6 + scored.hits * 0.12), urgency }
}

const paged = (items, query) => {
  const page = Number(query.page ?? 1)
  const pageSize = Number(query.pageSize ?? 20)
  return { items: items.slice((page - 1) * pageSize, page * pageSize), page, pageSize, totalCount: items.length, totalPages: Math.max(1, Math.ceil(items.length / pageSize)) }
}

const matches = (t, search) => !search || String(t.id).includes(search) || `${t.subject} ${userName(t.studentId)}`.toLowerCase().includes(search.toLowerCase())

// ---------- access ----------
const isStaff = (u) => u.roles.some((r) => ['Agent', 'Admin', 'SuperAdmin'].includes(r))
const isAdmin = (u) => u.roles.some((r) => ['Admin', 'SuperAdmin'].includes(r))

function requireRole(user, check) {
  if (!user) fail(401, 'Unauthorized', 'unauthorized')
  if (!check(user)) fail(403, 'Forbidden', 'forbidden')
}

function studentTicket(user, id) {
  requireRole(user, (u) => u.roles.includes('Student'))
  const ticket = byId(state.tickets, id)
  // Another student's ticket answers 404, like the backend
  if (!ticket || ticket.studentId !== user.id) fail(404, 'Ticket not found.', 'ticket_not_found')
  return ticket
}

function agentTicket(user, id) {
  requireRole(user, isStaff)
  const ticket = byId(state.tickets, id)
  if (!ticket) fail(404, 'Ticket not found.', 'ticket_not_found')
  if (!isAdmin(user) && !ticket.needsTriage && ticket.teamId !== user.teamId && ticket.agentId !== user.id)
    fail(403, 'This ticket belongs to another team.', 'ticket_other_team')
  return ticket
}

const touch = (t) => { t.updatedAt = now() }

function take(user, t) {
  if (t.agentId && t.agentId !== user.id && !isAdmin(user)) fail(409, 'Another agent is working on this ticket.', 'ticket_assigned_to_other')
  if (t.agentId !== user.id) {
    t.agentId = user.id
    addEvent(t, 'Assigned', user.id, null, user.fullName)
  }
  if (t.status === 'Open') {
    addEvent(t, 'StatusChange', user.id, 'Open', 'InProgress')
    t.status = 'InProgress'
  }
}

const notClosed = (t) => { if (t.status === 'Closed') fail(409, 'The ticket is closed.', 'ticket_closed') }

const fileNames = (form) => (form instanceof FormData ? form.getAll('files').filter((f) => f && f.name) : [])
const addFiles = (t, user, files) => files.forEach((f) => t.attachments.push({
  id: nextId(), fileName: f.name, mimeType: f.type || 'application/octet-stream', sizeBytes: f.size, uploadedBy: user.fullName, createdAt: now(),
}))

const notInDemo = () => fail(501, 'This screen needs the real API. Demo mode covers the student and support agent journeys.', 'demo_mode')

// ---------- routes: [method, path pattern, handler({ user, params, query, body })] ----------
const routes = [
  ['post', /^\/api\/auth\/login$/, ({ body }) => {
    const errors = {}
    if (!body.email) errors.Email = ['The Email field is required.']
    if (!body.password) errors.Password = ['The Password field is required.']
    if (Object.keys(errors).length) validation(errors)
    const user = users.find((u) => u.email === String(body.email).toLowerCase())
    if (!user || body.password !== DEMO_PASSWORD) fail(401, 'Invalid email or password.', 'invalid_credentials')
    return session(user)
  }],
  ['post', /^\/api\/auth\/register$/, ({ body }) => {
    if (users.some((u) => u.email === String(body.email).toLowerCase())) fail(409, 'An account with this email already exists.', 'email_exists')
    const user = { id: 100 + nextId(), fullName: body.fullName, email: String(body.email).toLowerCase(), roles: ['Student'], teamId: null, studentNumber: String(body.studentNumber).toUpperCase() }
    users.push(user)
    return session(user)
  }],
  ['post', /^\/api\/auth\/forgot-password$/, () => ({ message: 'If the email belongs to an account, a reset link has been sent (demo mode: no email is sent).' })],
  ['post', /^\/api\/auth\/reset-password$/, () => fail(400, 'The link is invalid or has expired.', 'invalid_or_expired_token')],
  ['get', /^\/api\/auth\/invitation$/, () => fail(400, 'The link is invalid or has expired.', 'invalid_or_expired_token')],

  ['get', /^\/api\/profile$/, ({ user }) => { requireRole(user, () => true); return profile(user) }],
  ['put', /^\/api\/profile$/, ({ user, body }) => {
    requireRole(user, () => true)
    if (!body.fullName?.trim()) validation({ FullName: ['The Full name field is required.'] })
    user.fullName = body.fullName.trim()
    return profile(user)
  }],

  // Master data lookups (dropdowns and filters)
  ['get', /^\/api\/teams\/lookup$/, () => teams.map(lookup)],
  ['get', /^\/api\/categories\/lookup$/, () => categories.map(lookup)],
  ['get', /^\/api\/categories$/, () => categories.map((c) => ({ id: c.id, name: c.name, teamId: c.teamId, teamName: byId(teams, c.teamId).name, isActive: true }))],
  ['get', /^\/api\/urgencies\/lookup$/, () => urgencies.map(lookup)],

  // Student tickets (UC-02, UC-03, UC-04)
  ['get', /^\/api\/tickets$/, ({ user, query }) => {
    requireRole(user, (u) => u.roles.includes('Student'))
    const list = state.tickets
      .filter((t) => t.studentId === user.id && (!query.status || t.status === query.status) && matches(t, query.search))
      .sort((a, b) => new Date(b.updatedAt ?? b.createdAt) - new Date(a.updatedAt ?? a.createdAt))
    return paged(list.map(listItem), query)
  }],
  ['post', /^\/api\/tickets$/, ({ user, body }) => {
    requireRole(user, (u) => u.roles.includes('Student'))
    const subject = String(body.get?.('subject') ?? '').trim()
    const description = String(body.get?.('description') ?? '').trim()
    const errors = {}
    if (!subject) errors.Subject = ['The Subject field is required.']
    if (!description) errors.Description = ['The Description field is required.']
    if (Object.keys(errors).length) validation(errors)
    const { category, confidence, urgency } = AI_ENABLED
      ? classify(`${subject} ${description}`)
      : { category: null, confidence: 0, urgency: urgencies[1] }   // AI off: manual triage, default priority
    const ticket = {
      id: state.nextTicketId++, studentId: user.id, subject, description, status: 'Open',
      categoryId: category?.id ?? null, urgencyId: urgency.id, teamId: category?.teamId ?? 1, agentId: null,
      needsTriage: !category, createdAt: now(), updatedAt: null, attachments: [], messages: [], events: [],
    }
    addFiles(ticket, user, fileNames(body))
    addEvent(ticket, 'Created', user.id, null, 'Open')
    if (AI_ENABLED) addEvent(ticket, 'Classified', null, null, `${category?.name ?? 'Unclassified'} (${confidence.toFixed(2)})`)
    state.tickets.push(ticket)
    return { status: 201, data: details(ticket, false) }
  }],
  ['get', /^\/api\/tickets\/(\d+)$/, ({ user, params }) => details(studentTicket(user, params[0]), false)],
  ['post', /^\/api\/tickets\/(\d+)\/messages$/, ({ user, params, body }) => {
    const t = studentTicket(user, params[0])
    notClosed(t)
    if (!body.body?.trim()) validation({ Body: ['The message cannot be empty.'] })
    t.messages.push({ id: nextId(), senderId: user.id, body: body.body.trim(), citedPassageId: null, createdAt: now() })
    if (t.status === 'Answered') { // UC-04 3a
      addEvent(t, 'StatusChange', user.id, 'Answered', 'InProgress')
      t.status = 'InProgress'
    }
    touch(t)
    return details(t, false)
  }],
  ['post', /^\/api\/tickets\/(\d+)\/attachments$/, ({ user, params, body }) => {
    const t = studentTicket(user, params[0])
    notClosed(t)
    addFiles(t, user, fileNames(body))
    touch(t)
    return details(t, false)
  }],
  ['post', /^\/api\/tickets\/(\d+)\/resolve$/, ({ user, params }) => {
    const t = studentTicket(user, params[0])
    notClosed(t)
    addEvent(t, 'StatusChange', user.id, t.status, 'Closed')
    t.status = 'Closed'
    touch(t)
    return details(t, false)
  }],

  // Agent workspace (UC-06, UC-07, UC-08)
  ['get', /^\/api\/agent\/queue$/, ({ user, query }) => {
    requireRole(user, isStaff)
    const yes = (v) => v === true || v === 'true'
    const list = state.tickets
      .filter((t) => isAdmin(user) ? (!query.teamId || t.teamId === Number(query.teamId)) : (t.needsTriage || t.teamId === user.teamId || t.agentId === user.id))
      .filter((t) => (query.status ? t.status === query.status : (yes(query.includeClosed) || t.status !== 'Closed')))
      .filter((t) => (!query.categoryId || t.categoryId === Number(query.categoryId)) && (!query.urgencyId || t.urgencyId === Number(query.urgencyId)))
      .filter((t) => (!yes(query.assignedToMe) || t.agentId === user.id) && (!yes(query.unassigned) || !t.agentId) && (!yes(query.needsTriage) || t.needsTriage))
      .filter((t) => matches(t, query.search))
      .map(listItem)
      .sort((a, b) => b.urgencyLevel - a.urgencyLevel || new Date(a.slaDueAt) - new Date(b.slaDueAt))
    return paged(list, query)
  }],
  ['get', /^\/api\/agent\/agents$/, ({ user, query }) => {
    requireRole(user, isStaff)
    return users.filter((u) => u.roles.includes('Agent') && (!query.teamId || u.teamId === Number(query.teamId))).map(lookup)
  }],
  ['get', /^\/api\/agent\/tickets\/(\d+)$/, ({ user, params }) => details(agentTicket(user, params[0]), true)],
  ['post', /^\/api\/agent\/tickets\/(\d+)\/claim$/, ({ user, params }) => {
    const t = agentTicket(user, params[0])
    notClosed(t)
    take(user, t)
    touch(t)
    return details(t, true)
  }],
  ['post', /^\/api\/agent\/tickets\/(\d+)\/reply$/, ({ user, params, body }) => {
    const t = agentTicket(user, params[0])
    notClosed(t)
    if (!body.body?.trim()) validation({ Body: ['The reply cannot be empty.'] }) // UC-08 3a
    take(user, t)
    t.messages.push({ id: nextId(), senderId: user.id, body: body.body.trim(), citedPassageId: body.citedPassageId || null, createdAt: now() })
    addEvent(t, 'StatusChange', user.id, t.status, 'Answered')
    t.status = 'Answered'
    touch(t)
    return details(t, true)
  }],
  ['put', /^\/api\/agent\/tickets\/(\d+)\/category$/, ({ user, params, body }) => {
    const t = agentTicket(user, params[0])
    const category = byId(categories, body.categoryId) ?? validation({ CategoryId: ['Choose a category.'] })
    addEvent(t, 'CategoryCorrected', user.id, byId(categories, t.categoryId)?.name ?? 'Unclassified', category.name)
    t.categoryId = category.id
    t.needsTriage = false
    if (t.teamId !== category.teamId) { // UC-06 3a: the ticket moves to the right queue
      addEvent(t, 'Reassigned', user.id, byId(teams, t.teamId)?.name, byId(teams, category.teamId).name)
      t.teamId = category.teamId
      t.agentId = null
    }
    touch(t)
    return details(t, true)
  }],
  ['put', /^\/api\/agent\/tickets\/(\d+)\/urgency$/, ({ user, params, body }) => {
    const t = agentTicket(user, params[0])
    const urgency = byId(urgencies, body.urgencyId) ?? validation({ UrgencyId: ['Choose a priority.'] })
    addEvent(t, 'UrgencyCorrected', user.id, byId(urgencies, t.urgencyId).name, urgency.name)
    t.urgencyId = urgency.id
    touch(t)
    return details(t, true)
  }],
  ['post', /^\/api\/agent\/tickets\/(\d+)\/reassign$/, ({ user, params, body }) => {
    const t = agentTicket(user, params[0])
    const team = byId(teams, body.teamId) ?? validation({ TeamId: ['Choose a team.'] })
    const agent = body.agentId ? byId(users, body.agentId) : null
    if (agent && agent.teamId !== team.id) fail(400, 'The agent is not a member of this team.', 'agent_not_in_team')
    addEvent(t, 'Reassigned', user.id, byId(teams, t.teamId)?.name, agent ? `${team.name} — ${agent.fullName}` : team.name)
    t.teamId = team.id
    t.agentId = agent?.id ?? null
    touch(t)
    return details(t, true)
  }],
  ['post', /^\/api\/agent\/tickets\/(\d+)\/close$/, ({ user, params }) => {
    const t = agentTicket(user, params[0])
    notClosed(t)
    addEvent(t, 'StatusChange', user.id, t.status, 'Closed')
    t.status = 'Closed'
    touch(t)
    return details(t, true)
  }],
  ['post', /^\/api\/agent\/tickets\/(\d+)\/suggestion$/, ({ user, params }) => {
    if (!AI_ENABLED) fail(400, 'AI suggestions are turned off.', 'ai_disabled')
    const t = agentTicket(user, params[0])
    suggestion(t, true)
    return details(t, true)
  }],
  ['post', /^\/api\/agent\/tickets\/(\d+)\/suggestions\/(\d+)\/feedback$/, ({ user, params, body }) => {
    if (!AI_ENABLED) fail(400, 'AI suggestions are turned off.', 'ai_disabled')
    const t = agentTicket(user, params[0])
    const s = suggestion(t)
    s.feedback = { isUseful: !!body.isUseful, comment: body.comment || null, agentName: user.fullName, createdAt: now() }
    return details(t, true)
  }],

  // Knowledge base (read-only in demo mode)
  ['get', /^\/api\/kb\/articles$/, ({ user, query }) => {
    requireRole(user, isStaff)
    const list = articles
      .filter((a) => (!query.categoryId || a.categoryId === Number(query.categoryId)) && (!query.status || query.status === 'Active'))
      .filter((a) => !query.search || a.title.toLowerCase().includes(String(query.search).toLowerCase()))
      .map(articleItem)
    return paged(list, query)
  }],
  ['get', /^\/api\/kb\/articles\/(\d+)$/, ({ user, params }) => {
    requireRole(user, isStaff)
    const a = byId(articles, params[0]) ?? fail(404, 'Article not found.', 'article_not_found')
    return { ...articleItem(a), body: a.passages.join('\n\n'), passages: a.passages.map((text, i) => ({ id: passageId(a.id, i), passageNo: i + 1, text, indexedAt: now() })) }
  }],

  ['get', /^\/api\/attachments\/(\d+)$/, () => new Blob(['Demo mode: sample file content.'], { type: 'text/plain' })],
]

function articleItem(a) {
  return {
    id: a.id, title: a.title, categoryId: a.categoryId, categoryName: byId(categories, a.categoryId).name, sourceUrl: a.sourceUrl,
    status: 'Active', version: 1, passageCount: a.passages.length, authorName: 'Demo Admin', createdAt: now(), updatedAt: null,
  }
}

function profile(user) {
  return { id: user.id, fullName: user.fullName, email: user.email, studentNumber: user.studentNumber ?? null, roles: user.roles, teamId: user.teamId, teamName: byId(teams, user.teamId)?.name ?? null }
}

function session(user) {
  return { accessToken: `demo-token-${user.id}`, tokenType: 'Bearer', expiresAt: new Date(Date.now() + 10 * 86400 * 1000).toISOString(), user: profile(user) }
}

// ---------- axios adapter ----------
function currentUser(config) {
  const header = config.headers?.Authorization ?? config.headers?.get?.('Authorization')
  const id = /demo-token-(\d+)/.exec(header ?? '')?.[1]
  return id ? byId(users, id) : null
}

function readBody(data) {
  if (data instanceof FormData || data instanceof Blob) return data
  try { return data ? JSON.parse(data) : {} } catch { return {} }
}

/** Axios adapter: answers the request from the routes above, after a short delay. */
export async function mockAdapter(config) {
  await new Promise((resolve) => setTimeout(resolve, LATENCY_MS))
  const method = config.method.toLowerCase()
  const path = config.url.replace(/^https?:\/\/[^/]+/, '').split('?')[0]
  const respond = (status, data) => ({ data, status, statusText: String(status), headers: {}, config, request: {} })

  try {
    const route = routes.find(([m, pattern]) => m === method && pattern.test(path))
    if (!route) notInDemo()
    const params = route[1].exec(path).slice(1)
    const result = route[2]({ user: currentUser(config), params, query: config.params ?? {}, body: readBody(config.data) })
    if (method !== 'get') save()
    return result && result.status && 'data' in result ? respond(result.status, result.data) : respond(200, result)
  } catch (error) {
    if (!(error instanceof ApiProblem)) throw error
    const response = respond(error.body.status, error.body)
    throw new AxiosError(error.body.title, AxiosError.ERR_BAD_REQUEST, config, {}, response)
  }
}
