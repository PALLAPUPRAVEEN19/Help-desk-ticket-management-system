function StatusBadge({ status }) {
  const className = status?.toLowerCase().replaceAll(' ', '-') || 'unknown'
  return <span className={`badge status-badge status-${className}`}>{status || 'Unknown'}</span>
}

export default StatusBadge
