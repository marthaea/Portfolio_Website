/**
 * Sends a form to Netlify Forms, which comes with the Netlify hosting the site
 * already uses, so no extra service is needed. Each form also has a hidden copy
 * in index.html, because Netlify finds forms by reading the built HTML.
 * Messages show up in the Netlify dashboard under Forms.
 */
export function encodeForm(data) {
  return new URLSearchParams(data).toString()
}

export async function submitNetlifyForm(name, fields, fetchImpl = globalThis.fetch) {
  const res = await fetchImpl('/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: encodeForm({ 'form-name': name, ...fields }),
  })
  if (!res.ok) throw new Error(`The form was not sent (status ${res.status}).`)
  return true
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Returns an object of messages keyed by field. An empty object means the form is fine. */
export function checkContact({ name = '', email = '', message = '' }) {
  const errors = {}
  if (!name.trim()) errors.name = 'Please add your name.'
  else if (name.trim().length > 100) errors.name = 'Please keep your name under 100 characters.'
  if (!EMAIL.test(email.trim())) errors.email = 'Please add an email address I can reply to.'
  if (message.trim().length < 10) errors.message = 'Please write a little more, at least 10 characters.'
  else if (message.trim().length > 3000) errors.message = 'Please keep your message under 3,000 characters.'
  return errors
}

/** Cleans a chatbot question before it is logged: trimmed, one line, at most 300 characters. */
export function cleanQuestion(q = '') {
  return String(q).replace(/\s+/g, ' ').trim().slice(0, 300)
}
