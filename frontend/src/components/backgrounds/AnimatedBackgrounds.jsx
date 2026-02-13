import { useEffect, useRef } from 'react'
import { useTheme } from '../../contexts/ThemeContext'

const prefersReducedMotion = () => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export const GradientMotionBackground = ({ className = '' }) => (
  <div className={`animated-surface ${className}`} aria-hidden="true">
    <div className="gradient-motion gradient-motion--primary"></div>
    <div className="gradient-motion gradient-motion--accent"></div>
    <div className="gradient-motion-noise"></div>
  </div>
)

export const BlobMorphBackground = ({ className = '' }) => (
  <div className={`animated-surface ${className}`} aria-hidden="true">
    <div className="blob-morph blob-morph--emerald"></div>
    <div className="blob-morph blob-morph--teal"></div>
    <div className="blob-morph blob-morph--blue"></div>
  </div>
)

export const ParticleFlowBackground = ({
  className = '',
  density = 70,
  speed = 0.25,
}) => {
  const canvasRef = useRef(null)
  const { theme } = useTheme()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    const reduceMotion = prefersReducedMotion()
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
    let animationFrame
    let particles = []
    let width = 0
    let height = 0

    const palette =
      theme === 'dark'
        ? [
            'rgba(34, 197, 94, 0.85)',
            'rgba(59, 130, 246, 0.75)',
            'rgba(45, 212, 191, 0.8)',
          ]
        : [
            'rgba(16, 185, 129, 0.85)',
            'rgba(14, 165, 233, 0.75)',
            'rgba(59, 130, 246, 0.7)',
          ]

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = rect.width
      height = rect.height
      const scaledWidth = width * dpr
      const scaledHeight = height * dpr

      if (canvas.width !== scaledWidth || canvas.height !== scaledHeight) {
        canvas.width = scaledWidth
        canvas.height = scaledHeight
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.scale(dpr, dpr)
      }

      const baseCount = Math.max(20, Math.round((width * height) / 15000))
      const particleCount = Math.min(120, Math.round(baseCount * (density / 40)))
      particles = Array.from({ length: particleCount }, () => createParticle(width, height))
    }

    const createParticle = (width, height) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * speed * 1.5,
      vy: (Math.random() * 0.6 + 0.15) * speed * 6,
      radius: Math.random() * 2.2 + 1.2,
      color: palette[Math.floor(Math.random() * palette.length)],
      opacity: 0.25 + Math.random() * 0.4,
    })

    const draw = () => {
      ctx.clearRect(0, 0, width, height)

      particles.forEach((particle) => {
        ctx.beginPath()
        ctx.fillStyle = particle.color
        ctx.globalAlpha = particle.opacity
        ctx.shadowBlur = 12
        ctx.shadowColor = particle.color
        ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0

        if (!reduceMotion) {
          particle.x += particle.vx
          particle.y += particle.vy
          particle.vx += (Math.random() - 0.5) * 0.002
          if (particle.x < -10) particle.x = width + 10
          if (particle.x > width + 10) particle.x = -10
          if (particle.y > height + 10) {
            particle.y = -10
            particle.x = Math.random() * width
          }
        }
      })

      ctx.globalAlpha = 1
    }

    const render = () => {
      draw()
      if (!reduceMotion) {
        animationFrame = requestAnimationFrame(render)
      }
    }

    resize()
    render()

    window.addEventListener('resize', resize)

    return () => {
      window.removeEventListener('resize', resize)
      if (animationFrame) cancelAnimationFrame(animationFrame)
    }
  }, [density, speed, theme])

  return (
    <div className={`animated-surface ${className}`} aria-hidden="true">
      <canvas ref={canvasRef} className="animated-surface__canvas"></canvas>
    </div>
  )
}

export const NetworkGraphBackground = ({
  className = '',
  nodes = 28,
  linkDistance = 140,
}) => {
  const canvasRef = useRef(null)
  const { theme } = useTheme()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    const reduceMotion = prefersReducedMotion()
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
    let animationFrame
    let graphNodes = []
    let width = 0
    let height = 0

    const nodeColor = theme === 'dark' ? 'rgba(209, 250, 229, 0.9)' : 'rgba(5, 150, 105, 0.9)'
    const lineColor = theme === 'dark' ? 'rgba(125, 211, 252, 0.9)' : 'rgba(14, 165, 233, 0.9)'

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = rect.width
      height = rect.height
      const scaledWidth = width * dpr
      const scaledHeight = height * dpr

      if (canvas.width !== scaledWidth || canvas.height !== scaledHeight) {
        canvas.width = scaledWidth
        canvas.height = scaledHeight
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.scale(dpr, dpr)
      }

      const baseCount = Math.max(12, Math.round((width * height) / 45000))
      const nodeCount = Math.min(60, Math.round(baseCount * (nodes / 24)))
      graphNodes = Array.from({ length: nodeCount }, () => createNode(width, height))
    }

    const createNode = (width, height) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      radius: Math.random() * 1.8 + 0.6,
    })

    const updateNode = (node, width, height) => {
      if (reduceMotion) return
      node.x += node.vx
      node.y += node.vy

      if (node.x < 0 || node.x > width) node.vx *= -1
      if (node.y < 0 || node.y > height) node.vy *= -1
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      const maxDistance = linkDistance

      graphNodes.forEach((node, index) => {
        for (let i = index + 1; i < graphNodes.length; i++) {
          const other = graphNodes[i]
          const dx = node.x - other.x
          const dy = node.y - other.y
          const distance = Math.hypot(dx, dy)

          if (distance < maxDistance) {
            const alpha = 1 - distance / maxDistance
            ctx.beginPath()
            ctx.strokeStyle = lineColor
            ctx.globalAlpha = alpha * 0.6
            ctx.moveTo(node.x, node.y)
            ctx.lineTo(other.x, other.y)
            ctx.stroke()
          }
        }

        ctx.beginPath()
        ctx.fillStyle = nodeColor
        ctx.globalAlpha = 0.9
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2)
        ctx.fill()
        ctx.globalAlpha = 1

        updateNode(node, width, height)
      })
    }

    const render = () => {
      draw()
      if (!reduceMotion) {
        animationFrame = requestAnimationFrame(render)
      }
    }

    resize()
    render()

    window.addEventListener('resize', resize)

    return () => {
      window.removeEventListener('resize', resize)
      if (animationFrame) cancelAnimationFrame(animationFrame)
    }
  }, [nodes, linkDistance, theme])

  return (
    <div className={`animated-surface ${className}`} aria-hidden="true">
      <canvas ref={canvasRef} className="animated-surface__canvas"></canvas>
    </div>
  )
}

export default {
  GradientMotionBackground,
  BlobMorphBackground,
  ParticleFlowBackground,
  NetworkGraphBackground,
}

