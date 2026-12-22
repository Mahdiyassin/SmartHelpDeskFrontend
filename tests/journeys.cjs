// Frontend user journeys + accessibility scan (axe-core, WCAG 2.1 A/AA) + screenshots.
// Usage: npm run test:e2e  (app running: npm run dev:mock, or npm run dev + API with demo data and MODE=real)
// node tests/journeys.cjs <baseUrl> <screenshotDir> [studentEmail] [agentEmail]
const { chromium } = require('playwright')
const fs = require('fs')
const path = require('path')

const BASE = process.argv[2] || 'http://localhost:5173'
const SHOTS = process.argv[3] || '/tmp/shots'
const STUDENT = process.argv[4] || 'student1@demo.smarthelpdesk.test'
const AGENT = process.argv[5] || 'it.agent@demo.smarthelpdesk.test'
const PASSWORD = 'Demo@12345'
const REAL = process.env.MODE === 'real' // real backend: no demo-only sample tickets (1001…)
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')
fs.mkdirSync(SHOTS, { recursive: true })

const results = []
const a11y = {}
let consoleErrors = []
let currentPage = null
const check = (name, ok, detail = '') => { results.push({ name, ok, detail }); console.log(`${ok ? '✓' : '✗'} ${name}${detail ? ' — ' + detail : ''}`) }

async function scan(page, screen) {
  await page.addScriptTag({ content: AXE })
  const r = await page.evaluate(async () => {
    const res = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } })
    return res.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, sample: v.nodes[0]?.target?.join(' ') }))
  })
  a11y[screen] = r
  return r
}

// New browser context that keeps the demo data (localStorage "smarthelpdesk.demo") but not the session
async function nextContext(browser, previous, options) {
  const state = await previous.storageState()
  const origins = state.origins.map((o) => ({ ...o, localStorage: o.localStorage.filter((x) => x.name === 'smarthelpdesk.demo') }))
  await previous.close()
  return browser.newContext({ ...options, storageState: { cookies: [], origins } })
}

// Compares with the configured viewport: mobile emulation widens window.innerWidth when content overflows
const noHorizontalScroll = async (page) => {
  await page.waitForTimeout(300)
  const width = page.viewportSize().width
  return page.evaluate((w) => document.documentElement.scrollWidth <= w + 1, width)
}

async function shot(page, name) {
  await page.waitForTimeout(250)
  await page.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: true })
}

async function signIn(page, email) {
  await page.goto(`${BASE}/login`)
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.getByRole('heading', { level: 1, name: /Welcome/ }).waitFor()
}

async function signOut(page) {
  await page.getByRole('button', { name: /account menu/i }).click()
  await page.getByRole('menuitem', { name: 'Sign out' }).click()
  await page.getByRole('heading', { name: 'Sign in' }).waitFor()
}

;(async () => {
  const browser = await chromium.launch()

  // ===== Journey 1: student submits a ticket (desktop) =====
  let ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  let page = await ctx.newPage()
  currentPage = page
  currentPage = page
  page.on('console', (m) => m.type() === 'error' && consoleErrors.push(m.text()))

  await page.goto(`${BASE}/login`)
  await page.getByRole('heading', { name: 'Sign in' }).waitFor()
  check('Login: page title set', (await page.title()).startsWith('Sign in'))
  await scan(page, 'login')
  await shot(page, 'j1-01-login-desktop')

  // Empty sign in → field errors, focus on the first invalid field
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.getByText('Email is required').waitFor()
  check('Login: empty form → focus on Email', await page.evaluate(() => document.activeElement?.id === 'field-email'))
  await page.getByLabel('Email').fill(STUDENT)
  await page.getByLabel('Password', { exact: true }).fill('Wrong@123')
  await page.getByRole('button', { name: 'Sign in' }).click()
  check('Login: wrong password → error message', await page.getByText('Invalid email or password.').isVisible().catch(() => false) || await page.getByText('Invalid email or password.').waitFor({ timeout: 3000 }).then(() => true).catch(() => false))
  await shot(page, 'j1-02-login-error')

  await page.getByLabel('Password', { exact: true }).fill(PASSWORD)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.getByRole('heading', { level: 1, name: /Welcome/ }).waitFor()
  check('Student: dashboard after sign in', true)
  await scan(page, 'dashboard-student')
  await shot(page, 'j1-03-dashboard')

  // Keyboard: first Tab reaches the skip link, Enter moves focus to main
  await page.keyboard.press('Tab')
  const skip = await page.evaluate(() => document.activeElement?.textContent)
  check('Keyboard: first Tab = "Skip to main content"', skip === 'Skip to main content', skip)
  await page.keyboard.press('Enter')
  check('Keyboard: skip link moves focus to main', await page.evaluate(() => document.activeElement?.id === 'main-content'))

  // My tickets (list, statuses)
  await page.getByRole('link', { name: 'My tickets' }).first().click()
  if (REAL) {
    // Fresh database: no tickets yet (UC-03 2a)
    await page.getByText('No tickets yet').waitFor()
    check('My tickets: empty state with link to New ticket', await page.getByRole('link', { name: 'Submit your first ticket' }).isVisible())
    await shot(page, 'r-empty-my-tickets')
  } else {
    await page.getByRole('table', { name: 'My tickets' }).waitFor()
  }
  const rows = await page.locator('tbody tr').count()
  check('My tickets: table lists the tickets', REAL || rows >= 3, `${rows} rows`)
  await scan(page, 'my-tickets')
  await shot(page, 'j1-04-my-tickets-desktop')

  // New ticket: empty submit → error summary with focus
  await page.getByRole('link', { name: 'New ticket' }).click()
  await page.getByRole('heading', { level: 1, name: 'New ticket' }).waitFor()
  await scan(page, 'new-ticket')
  await page.getByRole('button', { name: 'Submit ticket' }).click()
  await page.getByText('Please correct these 2 fields').waitFor()
  check('New ticket: empty title → error summary', true)
  check('New ticket: summary has the focus', await page.evaluate(() => document.activeElement?.innerText?.includes('Please correct')))
  check('New ticket: Subject marked invalid', await page.locator('#field-subject').getAttribute('aria-invalid') === 'true')
  await scan(page, 'new-ticket-errors')
  await shot(page, 'j1-05-new-ticket-validation')

  // Summary link moves focus to the field
  await page.getByRole('link', { name: /Subject is required/ }).click()
  check('New ticket: summary link focuses Subject', await page.evaluate(() => document.activeElement?.id === 'field-subject'))

  await page.locator('#field-subject').fill('Cannot connect to the campus Wi-Fi in the library')
  check('New ticket: error clears while typing', !(await page.locator('#field-subject').getAttribute('aria-invalid') === 'true'))
  await page.locator('#field-description').fill('Since this morning my laptop cannot join the wireless network in the library. I restarted it twice.')
  check('New ticket: character counter', await page.getByText(/ \/ 150/).isVisible())
  await shot(page, 'j1-06-new-ticket-filled')
  await page.getByRole('button', { name: 'Submit ticket' }).click()
  check('New ticket: submitting state', await page.getByRole('button', { name: 'Submitting…' }).isVisible().catch(() => false))

  // Confirmation page
  const heading = page.getByRole('heading', { level: 1, name: /Ticket #\d+ submitted/ })
  await heading.waitFor()
  const ticketTitle = await heading.innerText()
  check('Confirmation: ticket number shown', true, ticketTitle)
  check('Confirmation: heading has the focus', await page.evaluate(() => document.activeElement?.tagName === 'H1'))
  // AI turned off (Ai:Enabled = false): every new ticket goes to manual triage
  check('Confirmation: sent to General Support for triage', await page.getByText(/General Support/).first().isVisible()
    && await page.getByText('A support agent will review your ticket').isVisible())
  await scan(page, 'ticket-submitted')
  await shot(page, 'j1-07-confirmation')

  await page.getByRole('link', { name: 'View ticket' }).click()
  await page.getByRole('heading', { level: 1, name: /Cannot connect to the campus Wi-Fi/ }).waitFor()
  check('Ticket details: opens from confirmation', true)
  await scan(page, 'ticket-details-student')
  await shot(page, 'j1-08-ticket-details')
  const ticketUrl = page.url()
  const ticketId = ticketUrl.split('/').pop()
  await signOut(page)

  // ===== Journey 2: an agent sorts the ticket (triage) and answers it (desktop) =====
  await signIn(page, AGENT)
  await page.getByRole('link', { name: 'Ticket queue' }).first().click()
  await page.getByRole('table', { name: 'Ticket queue' }).waitFor()
  check('Queue: triage ticket is listed for an IT agent', await page.getByRole('link', { name: /Cannot connect to the campus Wi-Fi/ }).isVisible())
  await scan(page, 'queue')
  await shot(page, 'j2-01-queue-desktop')

  // Open with the keyboard: focus the link and press Enter
  await page.getByRole('link', { name: /Cannot connect to the campus Wi-Fi/ }).focus()
  await page.keyboard.press('Enter')
  await page.getByRole('heading', { level: 1, name: new RegExp(`#${ticketId}`) }).waitFor()
  check('Queue: row opens with Enter', true)
  await page.getByText('This ticket needs triage').waitFor()
  check('Ticket: AI panels hidden (AI off)', !(await page.getByText('AI suggestion').isVisible()) && !(await page.getByText('AI classification').isVisible()))
  await scan(page, 'agent-ticket')
  await shot(page, 'j2-02-agent-ticket')

  // Sort it: choose the category → confirmation → it moves to IT Support (the agent's team) and stays open
  await page.getByRole('combobox', { name: 'Correct category' }).click()
  await page.getByRole('option', { name: 'Wi-Fi and network' }).click()
  await page.getByRole('dialog').getByText(/belongs to IT Support/).waitFor()
  check('Category: confirmation says where the ticket goes', true)
  await shot(page, 'j2-02b-category-confirm')
  await page.getByRole('dialog').getByRole('button', { name: 'Move to IT Support' }).click()
  await page.getByText('Category corrected.').waitFor()
  check('Category: triage cleared, ticket stays open', !(await page.getByText('This ticket needs triage').isVisible()))

  // Empty reply is blocked (UC-08 3a)
  await page.getByRole('button', { name: 'Send reply' }).click()
  await page.getByText('The reply cannot be empty.').waitFor()
  check('Reply: empty reply blocked with message', true)
  check('Reply: focus back on the reply', await page.evaluate(() => document.activeElement?.id === 'field-reply'))
  await shot(page, 'j2-03-empty-reply')

  await page.locator('#field-reply').fill('Hello Sara,\n\nPlease forget the campus network on your laptop and connect again with your university account.\n\nBest regards,\nIvan')
  await page.getByRole('button', { name: 'Send reply' }).click()
  await page.getByText(/Reply sent|sent to the student/i).first().waitFor({ timeout: 5000 }).catch(() => {})
  await page.waitForTimeout(800)
  check('Reply: status is Answered', await page.getByText('Answered').first().isVisible())
  await shot(page, 'j2-04-reply-sent')

  // A category of another team moves the ticket away: confirm, then back to the queue with a message (no dead page)
  if (!REAL) {
    await page.goto(`${BASE}/queue/1005`)
    await page.getByText('This ticket needs triage').waitFor()
    await page.getByRole('combobox', { name: 'Correct category' }).click()
    await page.getByRole('option', { name: 'Tuition and payments' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Move to Finance' }).click()
    await page.waitForURL(/\/queue$/)
    check('Category to another team: back to the queue with a message', await page.getByText(/moved to Finance/).first().isVisible())
    await shot(page, 'j2-05-moved-to-other-team')
  }
  await signOut(page)

  // ===== Journey 1 (continued) on a phone: student reads the answer and resolves =====
  ctx = await nextContext(browser, ctx, { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
  page = await ctx.newPage()
  currentPage = page
  page.on('console', (m) => m.type() === 'error' && consoleErrors.push(m.text()))
  await signIn(page, STUDENT)
  await shot(page, 'm-01-dashboard-phone')
  await page.getByRole('button', { name: 'Open navigation menu' }).click()
  await shot(page, 'm-02-menu-phone')
  await page.getByRole('link', { name: 'My tickets' }).click()
  await page.getByRole('article').first().waitFor()
  check('Phone: tickets shown as cards', (await page.getByRole('article').count()) >= 1)
  check('Phone: no horizontal scroll', await noHorizontalScroll(page))
  await scan(page, 'my-tickets-phone')
  await shot(page, 'm-03-my-tickets-phone')
  await page.getByRole('link', { name: new RegExp(`#${ticketId}\\b`) }).click()
  await page.getByText('Support answered your ticket').waitFor()
  check('Phone: answered ticket shows the reply', true)
  check('Phone: no horizontal scroll on details', await noHorizontalScroll(page))
  await shot(page, 'm-04-answered-phone')
  await page.getByRole('button', { name: 'My issue is resolved' }).click()
  await page.getByRole('dialog').getByRole('button').last().click()
  await page.waitForTimeout(800)
  check('Phone: ticket closed', await page.getByText('This ticket is closed').isVisible())
  for (const url of REAL ? ['/', '/tickets', '/profile'] : ['/', '/tickets', '/tickets/1001', '/profile']) {
    await page.goto(`${BASE}${url}`)
    await page.getByRole('heading', { level: 1 }).first().waitFor()
    check(`Phone: no horizontal scroll on ${url}`, await noHorizontalScroll(page))
  }
  await page.goto(`${BASE}/tickets/new`)
  await page.getByRole('button', { name: 'Submit ticket' }).click()
  await page.getByText('Please correct these 2 fields').waitFor()
  check('Phone: no horizontal scroll on new ticket', await noHorizontalScroll(page))
  await shot(page, 'm-05-new-ticket-phone')

  // ===== Tablet: queue as cards =====
  ctx = await nextContext(browser, ctx, { viewport: { width: 768, height: 1024 } })
  page = await ctx.newPage()
  currentPage = page
  page.on('console', (m) => m.type() === 'error' && consoleErrors.push(m.text()))
  await signIn(page, AGENT)
  await page.goto(`${BASE}/queue`)
  if (REAL) {
    // The only ticket was closed in the phone journey: empty queue (UC-06 2a)
    await page.getByText('No open tickets').waitFor()
    check('Tablet: empty queue state', true)
  } else {
    await page.getByRole('article').first().waitFor()
    check('Tablet: queue shown as cards', true)
  }
  check('Tablet: no horizontal scroll', await noHorizontalScroll(page))
  await scan(page, 'queue-tablet')
  await shot(page, 't-01-queue-tablet')

  // Agent of IT opening a ticket that belongs to Finance → 403 message (sample ticket of demo mode)
  if (!REAL) {
    await page.goto(`${BASE}/queue/1004`)
    check('Other team ticket: message shown', await page.getByText('This ticket belongs to another team.').waitFor({ timeout: 5000 }).then(() => true).catch(() => false))
    await shot(page, 't-02-other-team')
  }

  // ===== Empty state: student with no matching tickets =====
  ctx = await nextContext(browser, ctx, { viewport: { width: 1280, height: 800 } })
  page = await ctx.newPage()
  currentPage = page
  await signIn(page, STUDENT)
  await page.goto(`${BASE}/tickets`)
  await page.getByLabel('Search by number or subject').fill('zzz-nothing')
  await page.getByText('No tickets match the filters').waitFor()
  check('Empty state: no matches + clear filters', await page.getByRole('button', { name: 'Clear filters' }).isVisible())
  await shot(page, 'e-01-empty-state')
  await ctx.close()

  await browser.close()

  const failed = results.filter((r) => !r.ok)
  console.log(`\n${results.length - failed.length} passed, ${failed.length} failed`)
  console.log('\nAccessibility (axe-core WCAG 2.1 A/AA) violations per screen:')
  for (const [screen, v] of Object.entries(a11y)) console.log(`  ${screen}: ${v.length === 0 ? 'none' : JSON.stringify(v)}`)
  const unique = [...new Set(consoleErrors)]
  console.log(`\nConsole errors: ${unique.length}`); unique.slice(0, 10).forEach((e) => console.log('  ' + e.slice(0, 200)))
  fs.writeFileSync(path.join(SHOTS, 'results.json'), JSON.stringify({ results, a11y, consoleErrors: unique }, null, 2))
  process.exit(failed.length ? 1 : 0)
})().catch(async (e) => {
  console.error('FATAL', e.message.split('\n')[0])
  if (currentPage) { console.error('URL', currentPage.url()); await currentPage.screenshot({ path: path.join(SHOTS, 'FAIL.png') }).catch(() => {}); console.error((await currentPage.locator('body').innerText().catch(() => '')).slice(0, 500)) }
  process.exit(2)
})
