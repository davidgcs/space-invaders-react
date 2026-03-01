import { useEffect, useState, useRef } from 'react'
import './App.scss'
import useSound from 'use-sound'
import bulletSound from './assets/bullet.mp3'

const Ship = ({ style }) => {
  return (
    <div className='player' style={style}>
      🛆
    </div>
  )
}

const Martian = ({ className, index }) => {
  return (
    <div className={className}>
      👾
    </div>
  )
}

const Bullet = ({ x, y }) => {
  return (
    <div
      className='bullet'
      style={{
        left: x + '%',
        bottom: y + '%'
      }}
    />
  )
}

function App() {
  const [enemies] = useState(Array(40).fill(true))
  const [playerPosition, setPlayerPosition] = useState(50)
  const [bullets, setBullets] = useState([])

  const [play] = useSound(bulletSound)

  const keys = useRef({})
  const animationRef = useRef(null)
  const lastTimeRef = useRef(0)
  const lastShotRef = useRef(0)
  const bulletIdRef = useRef(0)

  // 🚀 Crear bala
  const shoot = () => {
    const now = Date.now()

    if (now - lastShotRef.current > 250) {
      play()
      lastShotRef.current = now

      const newBullet = {
        id: bulletIdRef.current++,
        x: playerPosition,
        y: 5 // empieza un poco encima de la nave
      }

      setBullets(prev => [...prev, newBullet])
    }
  }

  // 🎮 Detectar teclas
  useEffect(() => {
    const handleKeyDown = (e) => {
      keys.current[e.key] = true

      if (e.code === 'Space') {
        shoot()
      }
    }

    const handleKeyUp = (e) => {
      keys.current[e.key] = false
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [playerPosition])

  // 🎬 Game loop
  useEffect(() => {
    const playerSpeed = 30
    const bulletSpeed = 60

    const update = (time) => {
      if (!lastTimeRef.current) {
        lastTimeRef.current = time
      }

      const deltaTime = (time - lastTimeRef.current) / 1000
      lastTimeRef.current = time

      // Movimiento jugador
      setPlayerPosition(prev => {
        let newPos = prev

        if (keys.current['ArrowLeft']) {
          newPos -= playerSpeed * deltaTime
        }

        if (keys.current['ArrowRight']) {
          newPos += playerSpeed * deltaTime
        }

        return Math.max(0, Math.min(100, newPos))
      })

      // Movimiento balas
      setBullets(prev =>
        prev
          .map(b => ({
            ...b,
            y: b.y + bulletSpeed * deltaTime
          }))
          .filter(b => b.y < 100) // eliminar si sale de pantalla
      )

      animationRef.current = requestAnimationFrame(update)
    }

    animationRef.current = requestAnimationFrame(update)

    return () => cancelAnimationFrame(animationRef.current)
  }, [])

  return (
    <>
      <h1>Space Invaders</h1>

      <div id='space' className='board'>
        <div className='enemies'>
          {enemies.map((_, i) => (
            <Martian className='martian' key={i} />
          ))}
        </div>

        <Ship style={{ left: playerPosition + '%' }} />

        {bullets.map(b => (
          <Bullet key={b.id} x={b.x} y={b.y} />
        ))}
      </div>
    </>
  )
}

export default App