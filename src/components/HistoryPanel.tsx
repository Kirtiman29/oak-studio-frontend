import type { GenerationRecord } from '../types/studio'
import { QUALITY_LABELS, formatDateTime } from '../utils/studio'
import { HistoryIcon, SparkIcon } from './StudioIcons'
import styles from './HistoryPanel.module.css'

interface HistoryPanelProps {
  history: GenerationRecord[]
  isLoading: boolean
  error: string | null
  selectedId: GenerationRecord['id'] | null
  onReuse: (item: GenerationRecord) => void
}

function HistoryPanel({
  history,
  isLoading,
  error,
  selectedId,
  onReuse,
}: HistoryPanelProps) {
  return (
    <section className={styles.panel}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Generation History</p>
          <h2 className={styles.title}>Reusable design sessions</h2>
          <p className={styles.subtitle}>
            Review previous outputs, jump back into a prompt, and iterate without
            losing your studio context.
          </p>
        </div>
        <div className={styles.headerIcon}>
          <HistoryIcon className={styles.icon} />
        </div>
      </div>

      {error ? <div className={styles.notice}>{error}</div> : null}

      {isLoading && history.length === 0 ? (
        <div className={styles.grid}>
          {Array.from({ length: 3 }).map((_, index) => (
            <article key={index} className={styles.skeletonCard}>
              <div className={styles.skeletonThumb} />
              <div className={styles.skeletonLine} />
              <div className={styles.skeletonLineShort} />
            </article>
          ))}
        </div>
      ) : history.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>
            <SparkIcon className={styles.icon} />
          </div>
          <h3 className={styles.emptyTitle}>No history yet</h3>
          <p className={styles.emptyText}>
            Your generated textile previews will appear here once you create the
            first design.
          </p>
        </div>
      ) : (
        <div className={styles.scrollRegion}>
          <div className={styles.grid}>
            {history.map((item) => {
              const active = selectedId === item.id

              return (
                <article
                  key={item.id}
                  className={[styles.card, active ? styles.cardActive : '']
                    .filter(Boolean)
                    .join(' ')}
                >
                  <div className={styles.thumbnailShell}>
                    {item.imageUrl ? (
                      <img className={styles.thumbnail} src={item.imageUrl} alt={item.prompt} />
                    ) : (
                      <div className={styles.thumbnailPlaceholder} />
                    )}
                    <div className={styles.thumbnailMeta}>
                      <span className={styles.qualityBadge}>
                        {QUALITY_LABELS[item.quality]}
                      </span>
                      <span
                        className={[
                          styles.saveBadge,
                          item.saved ? styles.saveBadgeSaved : styles.saveBadgeDraft,
                        ]
                          .filter(Boolean)
                          .join(' ')}
                      >
                        {item.saved ? 'Saved' : 'Draft'}
                      </span>
                    </div>
                  </div>

                  <div className={styles.cardBody}>
                    <p className={styles.prompt}>{item.prompt}</p>
                    <p className={styles.metaText}>{item.finalPrompt}</p>
                    <div className={styles.metaRow}>
                      <span>{formatDateTime(item.createdAt)}</span>
                      <span>{item.modelName}</span>
                    </div>
                    <button
                      type="button"
                      className={styles.reuseButton}
                      onClick={() => onReuse(item)}
                    >
                      Reuse
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}

export default HistoryPanel
