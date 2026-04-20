import { useId } from 'react'
import { CloseIcon, ImageIcon, UploadIcon } from './StudioIcons'
import styles from './ImageUploadField.module.css'

interface ImageUploadFieldProps {
  title: string
  helperText: string
  emptyBadgeText?: string
  activeBadgeText?: string
  previewText?: string
  previewUrl: string | null
  fileName: string | null
  onSelect: (file: File | null) => void
  onRemove: () => void
}

function ImageUploadField({
  title,
  helperText,
  emptyBadgeText = 'Optional',
  activeBadgeText = 'Image-to-image active',
  previewText = 'Generate textile variations from this source.',
  previewUrl,
  fileName,
  onSelect,
  onRemove,
}: ImageUploadFieldProps) {
  const inputId = useId()

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <div>
          <p className={styles.label}>{title}</p>
          <p className={styles.helper}>{helperText}</p>
        </div>
        <span className={styles.modeBadge}>
          {previewUrl ? activeBadgeText : emptyBadgeText}
        </span>
      </div>

      <input
        id={inputId}
        className={styles.input}
        type="file"
        accept="image/*"
        onChange={(event) => onSelect(event.target.files?.[0] ?? null)}
      />

      {previewUrl ? (
        <div className={styles.previewCard}>
          <div className={styles.previewMedia}>
            <img className={styles.previewImage} src={previewUrl} alt={fileName ?? 'Source upload'} />
          </div>
          <div className={styles.previewBody}>
            <div className={styles.previewMeta}>
              <span className={styles.previewName}>{fileName ?? 'Uploaded image'}</span>
              <span className={styles.previewText}>{previewText}</span>
            </div>
            <div className={styles.previewActions}>
              <label htmlFor={inputId} className={styles.secondaryAction}>
                <UploadIcon className={styles.actionIcon} />
                Replace
              </label>
              <button type="button" className={styles.removeAction} onClick={onRemove}>
                <CloseIcon className={styles.actionIcon} />
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <label htmlFor={inputId} className={styles.dropzone}>
          <span className={styles.dropIconShell}>
            <ImageIcon className={styles.dropIcon} />
          </span>
          <span className={styles.dropTitle}>Drop an image here or browse files</span>
          <span className={styles.dropText}>
            Ideal for reference swatches, motifs, artwork scans, or pattern directions.
          </span>
          <span className={styles.primaryAction}>
            <UploadIcon className={styles.actionIcon} />
            Choose image
          </span>
        </label>
      )}
    </div>
  )
}

export default ImageUploadField
