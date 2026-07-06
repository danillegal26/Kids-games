import styles from './GameCard.module.css'

export default function GameCard({ emoji, title, subtitle, color, onClick }) {
  return (
    <button
      className={styles.card}
      style={{ background: color }}
      onClick={onClick}
      aria-label={title}
    >
      <span className={styles.emoji}>{emoji}</span>
      <span className={styles.title}>{title}</span>
      {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
    </button>
  )
}
