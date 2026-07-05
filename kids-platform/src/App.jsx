import { useState } from 'react'
import Home from './pages/Home.jsx'
import BalloonGame from './games/BalloonGame.jsx'
import BugGame from './games/BugGame.jsx'
import StarCatch from './games/StarCatch.jsx'
import FruitSlice from './games/FruitSlice.jsx'
import ColorPaint from './games/ColorPaint.jsx'
import AnimalSounds from './games/AnimalSounds.jsx'
import BubblePop from './games/BubblePop.jsx'
import ShapeMatch from './games/ShapeMatch.jsx'
import RainbowDraw from './games/RainbowDraw.jsx'
import FishFeed from './games/FishFeed.jsx'
import FlowerGrow from './games/FlowerGrow.jsx'
import SnowGlobe from './games/SnowGlobe.jsx'
import MagicGarden from './games/MagicGarden.jsx'
import IceCream from './games/IceCream.jsx'
import CarWash from './games/CarWash.jsx'
import DinoFeed from './games/DinoFeed.jsx'
import TowerBuild from './games/TowerBuild.jsx'
import PizzaMaker from './games/PizzaMaker.jsx'
import RocketLaunch from './games/RocketLaunch.jsx'
import MagicWand from './games/MagicWand.jsx'
import PetDoctor from './games/PetDoctor.jsx'
import ToyPiano from './games/ToyPiano.jsx'
import MagicFlashlight from './games/MagicFlashlight.jsx'
import CookieDecorate from './games/CookieDecorate.jsx'

const GAMES = {
  balloon:BalloonGame, bug:BugGame, star:StarCatch, fruit:FruitSlice,
  paint:ColorPaint, animal:AnimalSounds, bubble:BubblePop, shape:ShapeMatch,
  rainbow:RainbowDraw, fish:FishFeed, flower:FlowerGrow, snow:SnowGlobe,
  garden:MagicGarden, icecream:IceCream, carwash:CarWash, dino:DinoFeed,
  tower:TowerBuild, pizza:PizzaMaker, rocket:RocketLaunch, wand:MagicWand,
  doctor:PetDoctor, piano:ToyPiano, flashlight:MagicFlashlight, cookie:CookieDecorate,
}

export default function App() {
  const [screen, setScreen] = useState('home')
  const GameComponent = GAMES[screen]
  if (screen==='home') return <Home onPlay={setScreen}/>
  if (GameComponent) return <GameComponent onBack={()=>setScreen('home')}/>
  return <Home onPlay={setScreen}/>
}
