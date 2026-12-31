import { AVATAR_GRADIENTS, initials } from '../lib/format.js';

const SIZES = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-lg',
  xl: 'w-20 h-20 text-2xl',
};

export default function Avatar({ name, color = 'violet', size = 'sm', className = '' }) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full bg-gradient-to-br font-bold text-white shadow-inner ring-1 ring-white/20 shrink-0 ${AVATAR_GRADIENTS[color] || AVATAR_GRADIENTS.violet} ${SIZES[size]} ${className}`}
      title={name}
    >
      {initials(name)}
    </span>
  );
}
