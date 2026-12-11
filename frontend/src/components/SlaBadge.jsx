import { formatDate } from '../utils/ticketUtils.js'

const EXEMPT_STATUSES = ['Resolved', 'Closed']

function SlaBadge({ ticket }) {
  if (ticket?.priorityVerified === false && ticket?.requestedPriority) {
    return <span className="badge sla-badge sla-pending">Priority Pending Verification</span>
  }

  if (!ticket?.slaDeadline) {
    return <span className="badge sla-badge sla-none">No SLA</span>
  }

  if (EXEMPT_STATUSES.includes(ticket.status)) {
    return (
      <span className="badge sla-badge sla-completed">
        SLA: {formatDate(ticket.slaDeadline)}
      </span>
    )
  }

  if (ticket.isOverdue) {
    return <span className="badge sla-badge sla-overdue">Overdue</span>
  }

  return (
    <span className="badge sla-badge sla-on-track">
      Due {formatDate(ticket.slaDeadline)}
    </span>
  )
}

export default SlaBadge
