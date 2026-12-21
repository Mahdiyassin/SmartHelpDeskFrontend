// Client-side checks with the same rules as the backend (the backend validates again)
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const STUDENT_NUMBER_REGEX = /^[A-Za-z0-9-]{4,20}$/

export const required = (value, label) => (!value || !String(value).trim() ? `${label} is required.` : undefined)

export const email = (value) =>
  required(value, 'Email') || (!EMAIL_REGEX.test(value.trim()) ? 'Enter a valid email address.' : undefined)

// 8–100 characters with an uppercase letter, a lowercase letter, a digit and a symbol
export const strongPassword = (value) => {
  if (!value) return 'Password is required.'
  const ok = value.length >= 8 && value.length <= 100 && /[A-Z]/.test(value) && /[a-z]/.test(value) && /\d/.test(value) && /[^A-Za-z0-9]/.test(value)
  return ok ? undefined : 'Use 8+ characters with an uppercase letter, a lowercase letter, a digit and a symbol.'
}

export const matches = (value, other) => (value !== other ? 'The passwords do not match.' : undefined)

export const studentNumber = (value) =>
  required(value, 'Student number') ||
  (!STUDENT_NUMBER_REGEX.test(value.trim()) ? 'Use 4-20 letters, digits or dashes.' : undefined)

export const maxLength = (value, max, label) => (value && value.length > max ? `${label} must be at most ${max} characters.` : undefined)
