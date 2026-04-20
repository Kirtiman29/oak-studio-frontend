import type { ReactNode } from 'react'
import { NAV_ITEMS } from '../data/studioOptions'
import { BrandMark, UserCircleIcon } from './StudioIcons'
import styles from './Header.module.css'

interface HeaderProps {
  activeModel: string
  rightMeta: ReactNode
}

function Header({ activeModel, rightMeta }: HeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.brandRow}>
        <div className={styles.brand}>
          <div className={styles.logoShell}>
            <BrandMark className={styles.logo} />
          </div>
          <div>
            <p className={styles.kicker}>AI Textile Studio</p>
            <h1 className={styles.title}>Generate premium textile patterns with AI</h1>
            <p className={styles.subtitle}>
              A creative design studio for prompt enhancement, rapid previews, and
              reusable generation sessions.
            </p>
          </div>
        </div>

        <div className={styles.profileWrap}>
          <div className={styles.modelPill}>Last model: {activeModel}</div>
          <div className={styles.profile}>
            <div className={styles.avatar}>
              <UserCircleIcon className={styles.avatarIcon} />
            </div>
            <div>
              <p className={styles.profileName}>Studio User</p>
              <p className={styles.profileRole}>Creative lead</p>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.navRow}>
        <nav className={styles.nav} aria-label="Dashboard navigation">
          {NAV_ITEMS.map((item, index) => (
            <button
              key={item}
              type="button"
              className={[styles.navItem, index === 0 ? styles.navItemActive : '']
                .filter(Boolean)
                .join(' ')}
            >
              {item}
            </button>
          ))}
        </nav>

        <div className={styles.meta}>{rightMeta}</div>
      </div>
    </header>
  )
}

export default Header
