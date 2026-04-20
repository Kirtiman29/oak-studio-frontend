import type { ButtonHTMLAttributes, ReactNode } from 'react'
import styles from './LoadingButton.module.css'

interface LoadingButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'ghost'
  fullWidth?: boolean
}

function LoadingButton({
  loading = false,
  children,
  className,
  disabled,
  fullWidth = false,
  type = 'button',
  variant = 'primary',
  ...props
}: LoadingButtonProps) {
  const classes = [
    styles.button,
    styles[variant],
    fullWidth ? styles.fullWidth : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <span className={styles.spinner} aria-hidden="true" /> : null}
      <span>{children}</span>
    </button>
  )
}

export default LoadingButton
