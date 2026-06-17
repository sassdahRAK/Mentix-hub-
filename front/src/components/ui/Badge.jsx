export default function Badge({ children, variant = 'pending', className = '' }) {
  const variants = {
    accepted:    'badge-accepted',
    pending:     'badge-pending',
    rejected:    'badge-rejected',
    mentor:      'badge-mentor',
    student:     'badge-student',
    mentorship:  'badge-mentorship',
    collaborate: 'badge-collaborate',
  };

  return (
    <span className={`badge ${variants[variant] ?? 'badge-pending'} ${className}`}>
      {children}
    </span>
  );
}
