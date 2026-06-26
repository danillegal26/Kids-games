import styles from './ScoreBar.module.css'

export default function ScoreBar({ score }) {
  const stars = Math.min(score, 8)
  const extra = score > 8 ? ` +${score - 8}` : ''
  return (
    <div className={styles.bar} aria-label={`Рахунок: ${score}`}>
      {'⭐'.repeat(stars)}{extra}
    </div>
  )
}
