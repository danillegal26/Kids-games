import styles from './BackButton.module.css'

export default function BackButton({ onClick }) {
  return (
    <button className={styles.btn} onClick={onClick} aria-label="На головну">
      🏠
    </button>
  )
}
