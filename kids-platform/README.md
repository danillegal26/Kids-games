# 🌟 Дитяча ігрова платформа

Проста ігрова платформа для дітей 3 років. Три міні-гри в одному додатку.

## Ігри

| Гра | Опис |
|-----|------|
| 🦸 Супергерой | Стрибай по дахах будівель |
| 🎈 Кульки | Лопай повітряні кульки |
| 🐛 Жучки | Дави мультяшних комашок |

## Запуск локально

```bash
npm install
npm run dev
```

Відкрий [http://localhost:5173](http://localhost:5173)

## Деплой на Vercel

### Варіант 1: через CLI

```bash
npm install -g vercel
vercel
```

### Варіант 2: через GitHub

1. Створи репозиторій на GitHub і запуш код:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USER/kids-platform.git
   git push -u origin main
   ```

2. Зайди на [vercel.com](https://vercel.com) → **Add New Project**
3. Імпортуй свій GitHub репозиторій
4. Vercel автоматично визначить Vite — натисни **Deploy**
5. Через ~30 секунд сайт готовий 🎉

## Структура проєкту

```
src/
  App.jsx                  # головний роутер
  main.jsx
  index.css                # глобальні анімації
  components/
    BackButton.jsx          # кнопка 🏠 назад
    GameCard.jsx            # картка гри на головному екрані
    ScoreBar.jsx            # рахунок зірочками
  pages/
    Home.jsx                # головний екран
  games/
    HeroGame.jsx            # 🦸 Супергерой
    BalloonGame.jsx         # 🎈 Кульки
    BugGame.jsx             # 🐛 Жучки
```

## Як додати нову гру

1. Створи `src/games/MyGame.jsx` і `src/games/MyGame.module.css`
2. Додай картку в `src/pages/Home.jsx` у масив `GAME_LIST`
3. Імпортуй компонент у `src/App.jsx` і додай його в об'єкт `GAMES`

Готово — нова гра з'явиться на головному екрані автоматично!
