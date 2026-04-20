import type { ReactNode } from 'react'
import styles from './StatCard.module.css'

interface StatCardProps {
  label: string
  value: string
  helper: string
  icon: ReactNode
  tone?: 'primary' | 'warm' | 'soft' | 'neutral'
}

function StatCard({
  label,
  value,
  helper,
  icon,
  tone = 'neutral',
}: StatCardProps) {
  return (
    <article className={[styles.card, styles[tone]].join(' ')}>
      <div className={styles.topRow}>
        <span className={styles.label}>{label}</span>
        <span className={styles.iconShell}>{icon}</span>
      </div>
      <p className={styles.value}>{value}</p>
      <p className={styles.helper}>{helper}</p>
    </article>
  )
}

export default StatCard
