import GameCard from '../components/GameCard.jsx'
import styles from './Home.module.css'

const GAME_LIST = [
  { id:'balloon',     emoji:'🎈', title:'Кульки!',      subtitle:'Лопай їх!',         color:'linear-gradient(145deg,#f50057,#ff4081)' },
  { id:'bug',         emoji:'🐛', title:'Жучки!',       subtitle:'Дави комашок!',     color:'linear-gradient(145deg,#00897b,#26a69a)' },
  { id:'pizza',       emoji:'🍕', title:'Піца!',        subtitle:'Готуй піцу!',       color:'linear-gradient(145deg,#e53935,#ff7043)' },
  { id:'cookie',      emoji:'🍪', title:'Печиво!',      subtitle:'Прикрась печиво!',  color:'linear-gradient(145deg,#f57c00,#ffa726)' },
  { id:'rocket',      emoji:'🚀', title:'Ракета!',      subtitle:'Запусти в космос!', color:'linear-gradient(145deg,#1565c0,#42a5f5)' },
  { id:'flashlight',  emoji:'🔦', title:'Ліхтарик!',    subtitle:'Знайди звірят!',   color:'linear-gradient(145deg,#37474f,#78909c)' },
  { id:'wand',        emoji:'🪄', title:'Магія!',       subtitle:'Перетворюй!',       color:'linear-gradient(145deg,#6a1b9a,#ab47bc)' },
  { id:'doctor',      emoji:'🩺', title:'Лікар!',       subtitle:'Лікуй звірят!',    color:'linear-gradient(145deg,#e91e63,#f48fb1)' },
  { id:'piano',       emoji:'🎹', title:'Піаніно!',     subtitle:'Грай музику!',      color:'linear-gradient(145deg,#7b1fa2,#ce93d8)' },
  { id:'star',        emoji:'⭐', title:'Зірочки!',     subtitle:'Збирай зірки!',    color:'linear-gradient(145deg,#f9a825,#ffca28)' },
  { id:'fruit',       emoji:'🍎', title:'Фрукти!',      subtitle:'Лови фрукти!',     color:'linear-gradient(145deg,#558b2f,#8bc34a)' },
  { id:'paint',       emoji:'🎨', title:'Малюй!',       subtitle:'Фарбуй!',          color:'linear-gradient(145deg,#8e24aa,#ab47bc)' },
  { id:'animal',      emoji:'🐮', title:'Звірята!',     subtitle:'Слухай звуки!',    color:'linear-gradient(145deg,#43a047,#66bb6a)' },
  { id:'bubble',      emoji:'💧', title:'Бульбашки!',   subtitle:'Лопай!',           color:'linear-gradient(145deg,#0288d1,#29b6f6)' },
  { id:'shape',       emoji:'🔵', title:'Фігури!',      subtitle:'Знайди колір!',    color:'linear-gradient(145deg,#5c6bc0,#7986cb)' },
  { id:'rainbow',     emoji:'🌈', title:'Веселка!',     subtitle:'Малюй пальцем!',   color:'linear-gradient(145deg,#f4511e,#ff7043)' },
  { id:'fish',        emoji:'🐠', title:'Рибки!',       subtitle:'Годуй рибок!',     color:'linear-gradient(145deg,#00838f,#26c6da)' },
  { id:'flower',      emoji:'🌸', title:'Квіти!',       subtitle:'Вирощуй!',         color:'linear-gradient(145deg,#d81b60,#f06292)' },
  { id:'snow',        emoji:'❄️', title:'Сніжок!',      subtitle:'Трясни шар!',      color:'linear-gradient(145deg,#1565c0,#42a5f5)' },
  { id:'garden',      emoji:'🌻', title:'Сад!',         subtitle:'Полий квіти!',     color:'linear-gradient(145deg,#558b2f,#8bc34a)' },
  { id:'icecream',    emoji:'🍦', title:'Морозиво!',    subtitle:'Збери кульки!',    color:'linear-gradient(145deg,#e91e63,#f48fb1)' },
  { id:'carwash',     emoji:'🚗', title:'Помий авто!',  subtitle:'Потри машинку!',   color:'linear-gradient(145deg,#1976d2,#64b5f6)' },
  { id:'dino',        emoji:'🦕', title:'Динозавр!',    subtitle:'Нагодуй дино!',    color:'linear-gradient(145deg,#2e7d32,#81c784)' },
  { id:'tower',       emoji:'🏗️', title:'Вежа!',        subtitle:'Будуй будинок!',   color:'linear-gradient(145deg,#6d4c41,#a1887f)' },
]

export default function Home({ onPlay }) {
  return (
    <div className={styles.screen}>
      <h1 className={styles.title}>🌟 Ігри! 🌟</h1>
      <p className={styles.subtitle}>Вибери гру!</p>
      <div className={styles.grid}>
        {GAME_LIST.map(g => (
          <GameCard key={g.id} emoji={g.emoji} title={g.title}
            subtitle={g.subtitle} color={g.color} onClick={() => onPlay(g.id)} />
        ))}
      </div>
    </div>
  )
}
