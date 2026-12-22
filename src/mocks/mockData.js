// Demo mode (VITE_USE_MOCKS=true): synthetic sample data. Every name, email and ticket is invented;
// the reserved ".test" domain is not a real address. Same accounts as the backend demo seed.

export const DEMO_PASSWORD = 'Demo@12345'

// Same as the backend setting Ai:Enabled. false = no classification (new tickets go to manual triage)
// and no suggested answers.
export const AI_ENABLED = false

export const teams = [
  { id: 1, name: 'General Support' },
  { id: 2, name: 'IT Support' },
  { id: 3, name: 'Registrar' },
  { id: 4, name: 'Finance' },
]

// keywords: used by the mock classifier (the real backend uses its AI service)
export const categories = [
  { id: 1, name: 'Password reset', teamId: 2, keywords: ['password', 'sign in', 'login', 'log in', 'locked', 'account'] },
  { id: 2, name: 'Wi-Fi and network', teamId: 2, keywords: ['wifi', 'wi-fi', 'wireless', 'network', 'internet', 'eduroam'] },
  { id: 3, name: 'Learning portal', teamId: 2, keywords: ['portal', 'moodle', 'course page', 'assignment upload', 'lms'] },
  { id: 4, name: 'Course registration', teamId: 3, keywords: ['registration', 'register', 'add', 'drop', 'section', 'enroll'] },
  { id: 5, name: 'Transcripts and certificates', teamId: 3, keywords: ['transcript', 'certificate', 'grades', 'diploma'] },
  { id: 6, name: 'Tuition and payments', teamId: 4, keywords: ['tuition', 'payment', 'fee', 'invoice', 'refund', 'scholarship'] },
]

export const urgencies = [
  { id: 1, name: 'Low', level: 1 },
  { id: 2, name: 'Medium', level: 2 },
  { id: 3, name: 'High', level: 3 },
  { id: 4, name: 'Critical', level: 4 },
]

// Resolution SLA in hours by priority level (same as the backend demo seed)
export const SLA_HOURS = { 1: 120, 2: 72, 3: 24, 4: 8 }

export const users = [
  { id: 1, fullName: 'Demo Admin', email: 'admin@demo.smarthelpdesk.test', roles: ['Admin'], teamId: null },
  { id: 2, fullName: 'Ivan IT Agent', email: 'it.agent@demo.smarthelpdesk.test', roles: ['Agent'], teamId: 2 },
  { id: 3, fullName: 'Rana Registrar Agent', email: 'registrar.agent@demo.smarthelpdesk.test', roles: ['Agent'], teamId: 3 },
  { id: 4, fullName: 'Fadi Finance Agent', email: 'finance.agent@demo.smarthelpdesk.test', roles: ['Agent'], teamId: 4 },
  { id: 5, fullName: 'Gina General Agent', email: 'general.agent@demo.smarthelpdesk.test', roles: ['Agent'], teamId: 1 },
  { id: 6, fullName: 'Sara Student', email: 'student1@demo.smarthelpdesk.test', roles: ['Student'], teamId: null, studentNumber: 'S-1001' },
  { id: 7, fullName: 'Omar Student', email: 'student2@demo.smarthelpdesk.test', roles: ['Student'], teamId: null, studentNumber: 'S-1002' },
]

export const articles = [
  {
    id: 1, categoryId: 1, title: 'Reset your university password', sourceUrl: 'https://demo.smarthelpdesk.test/kb/reset-password',
    passages: [
      'Open the sign-in page of the student portal and choose "Forgot password". Enter your university email; a reset link valid for 60 minutes is sent to it.',
      'After five wrong passwords the account is locked. Contact the IT Support desk to unlock it; resetting the password does not unlock the account.',
    ],
  },
  {
    id: 2, categoryId: 2, title: 'Connect to the campus Wi-Fi', sourceUrl: 'https://demo.smarthelpdesk.test/kb/wifi',
    passages: [
      'Select the "Campus-Secure" network and sign in with your university email and password. If it keeps disconnecting, forget the network on your device and connect again.',
      'Guests use the "Campus-Guest" network, which needs a daily code from the library desk.',
    ],
  },
  {
    id: 3, categoryId: 4, title: 'Add or drop a course', sourceUrl: 'https://demo.smarthelpdesk.test/kb/add-drop',
    passages: [
      'Courses can be added or dropped during the first two weeks of the semester from the registration page. A full section shows a waiting-list option.',
      'A registration hold (for example an unpaid balance) blocks changes until it is cleared by the office that placed it.',
    ],
  },
  {
    id: 4, categoryId: 6, title: 'Pay tuition fees', sourceUrl: 'https://demo.smarthelpdesk.test/kb/tuition',
    passages: [
      'Tuition can be paid online by card or at the Finance office. The receipt appears in the student portal within two working days.',
      'Installment plans must be requested before the payment deadline of each semester.',
    ],
  },
]

const hoursAgo = (h) => new Date(Date.now() - h * 3600 * 1000).toISOString()

// Starting tickets (one of each status, plus one that needs manual triage)
export const seedTickets = () => [
  {
    id: 1001, studentId: 6, subject: 'Wi-Fi keeps disconnecting in the library',
    description: 'Since Monday my laptop loses the campus Wi-Fi every few minutes in the library. Other places work.',
    status: 'Answered', categoryId: 2, urgencyId: 2, teamId: 2, agentId: 2, needsTriage: false, createdAt: hoursAgo(30), updatedAt: hoursAgo(5),
    messages: [{ senderId: 2, body: 'Hello Sara, please forget the "Campus-Secure" network on your laptop and connect again with your university account.', citedPassage: [2, 0], at: hoursAgo(5) }],
    events: [['Created', 6, null, 'Open', 30], ['Classified', null, null, 'Wi-Fi and network (0.82)', 30], ['Assigned', 2, null, 'Ivan IT Agent', 8], ['StatusChange', 2, 'InProgress', 'Answered', 5]],
  },
  {
    id: 1002, studentId: 6, subject: 'Cannot add CSCI 490 section 2',
    description: 'The registration page says the section is full but my advisor told me there are seats.',
    status: 'InProgress', categoryId: 4, urgencyId: 3, teamId: 3, agentId: 3, needsTriage: false, createdAt: hoursAgo(20), updatedAt: hoursAgo(2),
    messages: [],
    events: [['Created', 6, null, 'Open', 20], ['Classified', null, null, 'Course registration (0.77)', 20], ['Assigned', 3, null, 'Rana Registrar Agent', 2]],
  },
  {
    id: 1003, studentId: 6, subject: 'Forgot my portal password',
    description: 'I forgot my password and the reset email does not arrive.',
    status: 'Closed', categoryId: 1, urgencyId: 2, teamId: 2, agentId: 2, needsTriage: false, createdAt: hoursAgo(200), updatedAt: hoursAgo(180),
    messages: [{ senderId: 2, body: 'The reset link is valid for 60 minutes; please check the spam folder and request a new one.', citedPassage: [1, 0], at: hoursAgo(190) }],
    events: [['Created', 6, null, 'Open', 200], ['Classified', null, null, 'Password reset (0.91)', 200], ['StatusChange', 2, 'InProgress', 'Answered', 190], ['StatusChange', 6, 'Answered', 'Closed', 180]],
  },
  {
    id: 1004, studentId: 7, subject: 'Tuition payment not showing',
    description: 'I paid the tuition by card three days ago but the portal still shows an unpaid balance.',
    status: 'Open', categoryId: 6, urgencyId: 3, teamId: 4, agentId: null, needsTriage: false, createdAt: hoursAgo(10), updatedAt: null,
    messages: [],
    events: [['Created', 7, null, 'Open', 10], ['Classified', null, null, 'Tuition and payments (0.74)', 10]],
  },
  {
    id: 1005, studentId: 7, subject: 'Question about the library opening hours',
    description: 'Is the library open on Sunday during the exam period?',
    status: 'Open', categoryId: null, urgencyId: 2, teamId: 1, agentId: null, needsTriage: true, createdAt: hoursAgo(3), updatedAt: null,
    messages: [],
    events: [['Created', 7, null, 'Open', 3], ['Classified', null, null, 'Unclassified (0.31)', 3]],
  },
  {
    id: 1006, studentId: 7, subject: 'Learning portal shows the wrong course list',
    description: 'My dropped course still appears on the learning portal and the new one is missing.',
    status: 'Open', categoryId: 3, urgencyId: 2, teamId: 2, agentId: null, needsTriage: false, createdAt: hoursAgo(6), updatedAt: null,
    messages: [],
    events: [['Created', 7, null, 'Open', 6], ['Classified', null, null, 'Learning portal (0.69)', 6]],
  },
]
