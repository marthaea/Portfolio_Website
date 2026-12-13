import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkContact, cleanQuestion, encodeForm, submitNetlifyForm } from '../src/netlifyForm.js'

test('a complete message passes', () => {
  assert.deepEqual(checkContact({ name: 'Amina', email: 'amina@example.com', message: 'I need a website for my bakery.' }), {})
})

test('missing name, bad email and short message are all reported', () => {
  const e = checkContact({ name: ' ', email: 'amina@', message: 'hi' })
  assert.deepEqual(Object.keys(e).sort(), ['email', 'message', 'name'])
})

test('very long messages are refused', () => {
  const e = checkContact({ name: 'A', email: 'a@b.co', message: 'x'.repeat(3001) })
  assert.ok(e.message.includes('3,000'))
})

test('form data is url-encoded with the form name first', () => {
  assert.equal(encodeForm({ 'form-name': 'contact', name: 'A & B' }), 'form-name=contact&name=A+%26+B')
})

test('submit posts to the site root and throws when it fails', async () => {
  let call
  const ok = async (url, opts) => { call = { url, opts }; return { ok: true } }
  await submitNetlifyForm('contact', { name: 'A' }, ok)
  assert.equal(call.url, '/')
  assert.equal(call.opts.method, 'POST')
  assert.equal(call.opts.body, 'form-name=contact&name=A')
  await assert.rejects(submitNetlifyForm('contact', {}, async () => ({ ok: false, status: 404 })), /404/)
})

test('chatbot questions are cleaned before logging', () => {
  assert.equal(cleanQuestion('  what   is\n your  favourite movie? '), 'what is your favourite movie?')
  assert.equal(cleanQuestion('y'.repeat(400)).length, 300)
})
