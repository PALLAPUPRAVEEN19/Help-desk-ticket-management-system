const test = require('node:test')
const assert = require('node:assert/strict')
const Ticket = require('../models/Ticket')

function makeTicket(overrides = {}) {
  return new Ticket({
    title: 'Unable to access account',
    description: 'The account page returns an error when I sign in.',
    raisedBy: 'Avery',
    ...overrides,
  })
}

async function getValidationError(ticket) {
  try {
    await ticket.validate()
    return null
  } catch (error) {
    return error
  }
}

test('requires title, description, and requester', async () => {
  const error = await getValidationError(new Ticket())

  assert.ok(error)
  assert.ok(error.errors.title)
  assert.ok(error.errors.description)
  assert.ok(error.errors.raisedBy)
})

test('enforces ticket title and description lengths', async () => {
  assert.ok((await getValidationError(makeTicket({ title: 'Tiny' }))).errors.title)
  assert.ok((await getValidationError(makeTicket({ title: 'T'.repeat(101) }))).errors.title)
  assert.ok((await getValidationError(makeTicket({ description: 'Too short' }))).errors.description)
})

test('accepts only supported priorities and statuses', async () => {
  assert.ok((await getValidationError(makeTicket({ priority: 'Urgent' }))).errors.priority)
  assert.ok((await getValidationError(makeTicket({ status: 'Waiting' }))).errors.status)
  assert.equal(await getValidationError(makeTicket({ priority: 'High', status: 'Resolved' })), null)
})

test('defaults status and priority and enables timestamps', () => {
  const ticket = makeTicket()

  assert.equal(ticket.status, 'Open')
  assert.equal(ticket.priority, 'Medium')
  assert.deepEqual(ticket.comments, [])
  assert.equal(Ticket.schema.options.timestamps, true)
})

test('requires comment author and text', async () => {
  const ticket = makeTicket({ comments: [{ author: ' ', text: ' ' }] })
  const error = await getValidationError(ticket)

  assert.ok(error.errors['comments.0.author'])
  assert.ok(error.errors['comments.0.text'])
})
