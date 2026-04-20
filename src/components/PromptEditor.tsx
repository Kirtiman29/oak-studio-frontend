import styles from './PromptEditor.module.css'

interface PromptEditorProps {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder: string
  helperText?: string
  badge?: string
  rows?: number
}

function PromptEditor({
  label,
  value,
  onChange,
  placeholder,
  helperText,
  badge,
  rows = 5,
}: PromptEditorProps) {
  return (
    <label className={styles.wrapper}>
      <span className={styles.labelRow}>
        <span className={styles.label}>{label}</span>
        {badge ? <span className={styles.badge}>{badge}</span> : null}
      </span>
      <textarea
        className={styles.textarea}
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
      <span className={styles.footer}>
        <span>{helperText ?? 'Describe motif, texture, and mood in detail.'}</span>
        <span>{value.trim().length} chars</span>
      </span>
    </label>
  )
}

export default PromptEditor
