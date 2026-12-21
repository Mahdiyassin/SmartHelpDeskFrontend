import { required } from './validators'

// Field checks shared by the master data forms (the backend validates again)
export const name = (max) => (value) =>
  required(value, 'Name') || (value.trim().length > max ? `Name must be at most ${max} characters.` : undefined)

export const optionalMax = (max, label) => (value) =>
  value && value.length > max ? `${label} must be at most ${max} characters.` : undefined

export const optionalEmail = (value) =>
  value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? 'Enter a valid email address.' : undefined

export const selected = (label) => (value) => (!value ? `Select ${label}.` : undefined)

export const integerBetween = (min, max, label) => (value) => {
  const number = Number(value)
  if (value === '' || value === null || value === undefined) return `${label} is required.`
  return Number.isInteger(number) && number >= min && number <= max ? undefined : `${label} must be a whole number from ${min} to ${max}.`
}
