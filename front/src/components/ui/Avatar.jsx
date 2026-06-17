export default function Avatar({ src, name = '', size = 40 }) {
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  const colors = [
    'bg-purple-200 text-purple-800',
    'bg-blue-200 text-blue-800',
    'bg-green-200 text-green-800',
    'bg-pink-200 text-pink-800',
    'bg-yellow-200 text-yellow-800',
  ];
  const color = colors[(name.charCodeAt(0) ?? 0) % colors.length];

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        style={{ width: size, height: size }}
        className="rounded-full object-cover flex-shrink-0"
      />
    );
  }

  return (
    <div
      style={{ width: size, height: size, fontSize: size * 0.38 }}
      className={`rounded-full flex items-center justify-center font-bold flex-shrink-0 ${color}`}
    >
      {initials || '?'}
    </div>
  );
}
