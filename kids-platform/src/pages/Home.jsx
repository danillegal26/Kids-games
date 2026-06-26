import GameCard from '../components/GameCard.jsx'
import styles from './Home.module.css'

const GAME_LIST = [
  {
    id: 'hero',
    emoji: '🦸',
    title: 'Супергерой!',
    subtitle: 'Стрибай по дахах',
    color: 'linear-gradient(145deg, #7c4dff, #651fff)',
  },
  {
    id: 'balloon',
    emoji: '🎈',
    title: 'Кульки!',
    subtitle: 'Лопай їх усі',
    color: 'linear-gradient(145deg, #f50057, #ff4081)',
  },
  {
    id: 'bug',
    emoji: '🐛',
    title: 'Жучки!',
    subtitle: 'Дави комашок',
    color: 'linear-gradient(145deg, #00897b, #26a69a)',
  },
]

export default function Home({ onPlay }) {
  return (
    <div className={styles.screen}>
      <h1 className={styles.title}>🌟 Ігри! 🌟</h1>
      <p className={styles.subtitle}>Вибери гру!</p>

      <div className={styles.grid}>
        {GAME_LIST.map((g) => (
          <GameCard
            key={g.id}
            emoji={g.emoji}
            title={g.title}
            subtitle={g.subtitle}
            color={g.color}
            onClick={() => onPlay(g.id)}
          />
        ))}
      </div>

      <div className={styles.decoration}>🎮</div>
    </div>
  )
}
