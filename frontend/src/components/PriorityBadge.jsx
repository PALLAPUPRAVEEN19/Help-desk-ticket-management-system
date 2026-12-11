function PriorityBadge({ priority }) {
  const className = priority?.toLowerCase() || 'unknown'
  return <span className={`badge priority-badge priority-${className}`}>{priority || 'Unknown'}</span>
}

export default PriorityBadge
