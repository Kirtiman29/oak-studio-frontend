import { QUALITY_OPTIONS } from '../data/studioOptions'
import type { QualityLevel } from '../types/studio'
import styles from './QualitySelector.module.css'

interface QualitySelectorProps {
  value: QualityLevel
  onChange: (value: QualityLevel) => void
}

function QualitySelector({ value, onChange }: QualitySelectorProps) {
  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <div>
          <p className={styles.label}>Quality</p>
          <p className={styles.helper}>Choose the render depth for your textile preview.</p>
        </div>
      </div>
      <div className={styles.group} role="radiogroup" aria-label="Generation quality">
        {QUALITY_OPTIONS.map((option) => {
          const active = option.value === value

          return (
            <button
              key={option.value}
              type="button"
              className={[styles.option, active ? styles.optionActive : '']
                .filter(Boolean)
                .join(' ')}
              onClick={() => onChange(option.value)}
              aria-pressed={active}
            >
              <span className={styles.optionLabel}>{option.label}</span>
              <span className={styles.optionDescription}>{option.description}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default QualitySelector
