const test = require('node:test')
const assert = require('node:assert/strict')
const { ADMIN, EMPLOYEE, SUPPORT_STAFF } = require('../config/roles')
const { canAccessTicket, getTicketAccessFilter } = require('../services/ticketAccess')

const employee = { _id: 'employee-1', email: 'employee@example.test', role: EMPLOYEE }
const ticket = { createdBy: 'employee-1', assignedTo: 'support-1', raisedBy: 'Employee' }

test('employees can access only their tickets, including legacy tickets matching their email', () => {
  assert.equal(canAccessTicket(employee, ticket), true)
  assert.equal(canAccessTicket({ ...employee, _id: 'employee-2' }, ticket), false)
  assert.equal(canAccessTicket(employee, { raisedBy: employee.email }), true)
  assert.equal(canAccessTicket(employee, { raisedBy: 'another@example.test' }), false)
})

test('support staff can access only tickets assigned to them', () => {
  assert.equal(canAccessTicket({ _id: 'support-1', role: SUPPORT_STAFF }, ticket), true)
  assert.equal(canAccessTicket({ _id: 'support-2', role: SUPPORT_STAFF }, ticket), false)
})

test('admins can access all tickets and list filters enforce role scope', () => {
  assert.equal(canAccessTicket({ role: ADMIN }, ticket), true)
  assert.deepEqual(getTicketAccessFilter(employee), {
    $or: [
      { createdBy: employee._id },
      { createdBy: { $exists: false }, raisedBy: employee.email },
    ],
  })
  assert.deepEqual(getTicketAccessFilter({ _id: 'support-1', role: SUPPORT_STAFF }), { assignedTo: 'support-1' })
  assert.deepEqual(getTicketAccessFilter({ role: ADMIN }), {})
})
