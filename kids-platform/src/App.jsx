import { useState } from 'react'
import Home from './pages/Home.jsx'
import HeroGame from './games/HeroGame.jsx'
import BalloonGame from './games/BalloonGame.jsx'
import BugGame from './games/BugGame.jsx'

const GAMES = {
  hero:    HeroGame,
  balloon: BalloonGame,
  bug:     BugGame,
}

export default function App() {
  const [screen, setScreen] = useState('home')

  const goHome = () => setScreen('home')
  const GameComponent = GAMES[screen]

  if (screen === 'home') return <Home onPlay={setScreen} />
  if (GameComponent)     return <GameComponent onBack={goHome} />
  return <Home onPlay={setScreen} />
}
