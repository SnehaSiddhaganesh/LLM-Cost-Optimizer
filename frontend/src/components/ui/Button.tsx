import clsx from 'clsx'
import type { ButtonHTMLAttributes } from 'react'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'accent' | 'dark'
  size?: 'sm' | 'lg'
  loading?: boolean
}

const variants = {
  accent: 'bg-marigold text-ink hover:bg-[#ffc933]',
  dark: 'bg-ink text-white hover:bg-[#1c3459]',
}

export function Button({
  variant = 'accent',
  size = 'lg',
  loading = false,
  className,
  children,
  disabled,
  ...props
}: Props) {
  return (
    <button
      aria-busy={loading}
      disabled={disabled || loading}
      className={clsx(
        'inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-colors duration-150 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-80',
        size === 'lg' ? 'h-12 px-6 text-base' : 'h-10 px-4 text-sm',
        variants[variant],
        className,
      )}
      {...props}
    >
      {loading && (
        <svg
          className="size-4 animate-spin motion-reduce:animate-none"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" />
          <path
            d="M21 12a9 9 0 0 0-9-9"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      )}
      {children}
    </button>
  )
}
