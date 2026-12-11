const test = require('node:test')
const assert = require('node:assert/strict')
const Ticket = require('../models/Ticket')
const ticketRepository = require('../repositories/ticketRepository')
const ticketService = require('../services/ticketService')
const { ADMIN, EMPLOYEE, SUPPORT_STAFF } = require('../config/roles')
const {
  calculateSlaDeadline,
  formatTicketWithSla,
  getSlaHours,
  isTicketOverdue,
} = require('../services/slaService')

test('returns configured SLA hours for Low, Medium, and High priorities', () => {
  assert.equal(getSlaHours('Low'), 48)
  assert.equal(getSlaHours('Medium'), 24)
  assert.equal(getSlaHours('High'), 4)
  assert.equal(getSlaHours('Unknown'), null)
})

test('calculates SLA deadlines from server-side base time for each priority', () => {
  const base = new Date('2026-01-01T00:00:00.000Z')

  assert.equal(calculateSlaDeadline('Low', base).toISOString(), '2026-01-03T00:00:00.000Z')
  assert.equal(calculateSlaDeadline('Medium', base).toISOString(), '2026-01-02T00:00:00.000Z')
  assert.equal(calculateSlaDeadline('High', base).toISOString(), '2026-01-01T04:00:00.000Z')
})

test('marks verified open or in-progress tickets overdue only after slaDeadline', () => {
  const deadline = new Date('2026-01-02T00:00:00.000Z')
  const before = new Date('2026-01-01T23:59:59.000Z')
  const after = new Date('2026-01-02T00:00:01.000Z')

  assert.equal(isTicketOverdue({ status: 'Open', priorityVerified: true, slaDeadline: deadline }, before), false)
  assert.equal(isTicketOverdue({ status: 'Open', priorityVerified: true, slaDeadline: deadline }, after), true)
  assert.equal(isTicketOverdue({ status: 'In Progress', priorityVerified: true, slaDeadline: deadline }, after), true)
  assert.equal(isTicketOverdue({ status: 'Open', priorityVerified: false, slaDeadline: deadline }, after), false)
})

test('never marks Resolved or Closed tickets as overdue', () => {
  const pastDeadline = new Date('2025-01-01T00:00:00.000Z')
  const now = new Date('2026-01-02T00:00:00.000Z')

  assert.equal(isTicketOverdue({ status: 'Resolved', priorityVerified: true, slaDeadline: pastDeadline }, now), false)
  assert.equal(isTicketOverdue({ status: 'Closed', priorityVerified: true, slaDeadline: pastDeadline }, now), false)
})

test('handles legacy tickets without SLA fields safely', async () => {
  const legacyTicket = new Ticket({
    title: 'Legacy ticket without SLA',
    description: 'This ticket existed before SLA fields were added.',
    raisedBy: 'legacy@example.test',
  })

  await legacyTicket.validate()
  assert.equal(legacyTicket.slaDeadline, null)
  assert.equal(legacyTicket.requestedPriority, null)
  assert.equal(legacyTicket.priorityVerified, false)
  assert.equal(isTicketOverdue(legacyTicket), false)

  const formatted = formatTicketWithSla({ _id: 'legacy-1', status: 'Open' })
  assert.equal(formatted.isOverdue, false)
})

test('employee creates ticket with requestedPriority, priorityVerified=false, and no active SLA', async () => {
  const originalCreate = ticketRepository.create

  try {
    let createdPayload = null
    ticketRepository.create = async (data) => {
      createdPayload = data
      return { _id: 't1', ...data, status: 'Open' }
    }

    const employeeUser = { _id: 'emp-1', name: 'Alex', role: EMPLOYEE }
    const created = await ticketService.createTicket(
      {
        title: 'Printer offline',
        description: 'Cannot print from floor 2.',
        priority: 'High',
        priorityVerified: true,
        slaDeadline: '2026-01-01T00:00:00.000Z',
      },
      employeeUser,
    )

    assert.equal(createdPayload.requestedPriority, 'High')
    assert.equal(createdPayload.priorityVerified, false)
    assert.equal(createdPayload.slaDeadline, null)
    assert.equal(createdPayload.priorityVerifiedBy, null)
    assert.equal(createdPayload.priorityVerifiedAt, null)
    assert.equal(created.priorityVerified, false)
    assert.equal(created.slaDeadline, null)
    assert.equal(created.isOverdue, false)
  } finally {
    ticketRepository.create = originalCreate
  }
})

test('admin verifies requested priority or overrides it and activates SLA', async () => {
  const originalVerifyPriority = ticketRepository.verifyPriority

  try {
    let verifyUpdate = null
    ticketRepository.verifyPriority = async (id, update) => {
      verifyUpdate = { id, ...update }
      return {
        _id: id,
        requestedPriority: 'Low',
        priority: update.priority,
        priorityVerified: true,
        priorityVerifiedBy: update.priorityVerifiedBy,
        priorityVerifiedAt: update.priorityVerifiedAt,
        slaDeadline: update.slaDeadline,
        status: 'Open',
      }
    }

    const adminUser = { _id: 'admin-1', name: 'Admin', role: ADMIN }
    const beforeVerify = Date.now()
    const verified = await ticketService.verifyTicketPriority(
      '507f1f77bcf86cd799439011',
      { priority: 'High' },
      adminUser,
    )
    const afterVerify = Date.now()

    assert.equal(verifyUpdate.priority, 'High')
    assert.equal(String(verifyUpdate.priorityVerifiedBy), 'admin-1')
    assert.ok(verifyUpdate.priorityVerifiedAt instanceof Date)
    assert.ok(verifyUpdate.slaDeadline instanceof Date)
    assert.ok(verifyUpdate.slaDeadline.getTime() >= beforeVerify + 4 * 3600 * 1000)
    assert.ok(verifyUpdate.slaDeadline.getTime() <= afterVerify + 4 * 3600 * 1000)
    assert.equal(verified.priorityVerified, true)
    assert.equal(verified.requestedPriority, 'Low')
    assert.equal(verified.priority, 'High')
    assert.equal(verified.isOverdue, false)
  } finally {
    ticketRepository.verifyPriority = originalVerifyPriority
  }
})

test('admin priority change after verification recalculates SLA deadline', async () => {
  const originalFindById = ticketRepository.findById
  const originalUpdatePriority = ticketRepository.updatePriority

  try {
    ticketRepository.findById = async (id) => ({
      _id: id,
      priority: 'Medium',
      priorityVerified: true,
      status: 'Open',
    })

    let updatedDeadline = null
    ticketRepository.updatePriority = async (_id, priority, slaDeadline) => {
      updatedDeadline = slaDeadline
      return { _id: 't1', priority, priorityVerified: true, slaDeadline, status: 'Open' }
    }

    const adminUser = { _id: 'admin-1', name: 'Admin', role: ADMIN }
    const beforeChange = Date.now()
    const updated = await ticketService.changeTicketPriority(
      '507f1f77bcf86cd799439011',
      { priority: 'Low' },
      adminUser,
    )
    const afterChange = Date.now()

    assert.ok(updatedDeadline instanceof Date)
    assert.ok(updatedDeadline.getTime() >= beforeChange + 48 * 3600 * 1000)
    assert.ok(updatedDeadline.getTime() <= afterChange + 48 * 3600 * 1000)
    assert.equal(updated.priority, 'Low')
    assert.equal(updated.isOverdue, false)
  } finally {
    ticketRepository.findById = originalFindById
    ticketRepository.updatePriority = originalUpdatePriority
  }
})

test('employees and support staff cannot verify or modify approved priority', async () => {
  const employeeUser = { _id: 'emp-1', name: 'Alex', role: EMPLOYEE }
  const staffUser = { _id: 'staff-1', name: 'Sam', role: SUPPORT_STAFF }

  await assert.rejects(
    ticketService.verifyTicketPriority('507f1f77bcf86cd799439011', { priority: 'High' }, employeeUser),
    { statusCode: 403 },
  )
  await assert.rejects(
    ticketService.verifyTicketPriority('507f1f77bcf86cd799439011', { priority: 'High' }, staffUser),
    { statusCode: 403 },
  )
  await assert.rejects(
    ticketService.changeTicketPriority('507f1f77bcf86cd799439011', { priority: 'Low' }, employeeUser),
    { statusCode: 403 },
  )
  await assert.rejects(
    ticketService.changeTicketPriority('507f1f77bcf86cd799439011', { priority: 'Low' }, staffUser),
    { statusCode: 403 },
  )
})
