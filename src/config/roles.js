// Role names, same as the backend (Data/Seed/RoleNames)
export const ROLES = {
  superAdmin: 'SuperAdmin',
  admin: 'Admin',
  agent: 'Agent',
  student: 'Student',
}

export const ADMIN_ROLES = [ROLES.superAdmin, ROLES.admin]

// Support staff: work the ticket queue and read the knowledge base
export const STAFF_ROLES = [ROLES.superAdmin, ROLES.admin, ROLES.agent]

export const STUDENT_ROLES = [ROLES.student]

// Roles an admin can invite (students register themselves)
export const INVITE_ROLES = [ROLES.agent, ROLES.admin]

// Roles an admin can set when editing a user
export const EDITABLE_ROLES = [ROLES.student, ROLES.agent, ROLES.admin]

// Account statuses returned by the backend (UserStatus enum)
export const USER_STATUSES = ['Active', 'Pending', 'Locked', 'Inactive']

export const hasAnyRole = (user, roles) => !!user && user.roles.some((role) => roles.includes(role))
