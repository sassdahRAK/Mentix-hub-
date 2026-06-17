import Spinner from './Spinner';

export default function Button({
  children,
  type = 'button',
  variant = 'primary',
  loading = false,
  disabled = false,
  fullWidth = false,
  onClick,
  className = '',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-200 px-5 py-3 text-sm cursor-pointer';

  const variants = {
    primary: 'bg-purple-700 text-white hover:bg-purple-800 disabled:opacity-50',
    outline: 'border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50',
    ghost: 'text-purple-700 hover:bg-purple-50 disabled:opacity-50',
    danger: 'bg-red-500 text-white hover:bg-red-600 disabled:opacity-50',
    success: 'bg-green-500 text-white hover:bg-green-600 disabled:opacity-50',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`${base} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading && <Spinner size={16} color={variant === 'primary' ? '#fff' : '#6B21E8'} />}
      {children}
    </button>
  );
}
