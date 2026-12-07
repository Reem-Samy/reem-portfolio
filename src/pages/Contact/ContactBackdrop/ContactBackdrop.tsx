import { gsap } from 'gsap'
import { useEffect, useRef } from 'react'
import styles from './ContactBackdrop.module.css'
import { SILK_FRAGMENT, SILK_VERTEX } from './silkShader'

/** Drawing size as a share of the screen (the folds are soft, so a smaller buffer looks the same). */
const RESOLUTION = 0.5
/** Speed of the drift (shader time units per second). */
const SPEED = 0.06

/** `#rrggbb` → [r, g, b] in 0–1. */
const rgb = (hex: string): [number, number, number] => {
  const value = parseInt(hex.replace('#', ''), 16)
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255]
}

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) throw new Error('No shader')
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'Shader error')
  return shader
}

/**
 * The Contact page's fixed backdrop: slowly drifting folds of dark silk
 * (see silkShader.ts) behind the whole page. It draws only while the tab
 * is visible; with reduced motion it draws one still frame. Without WebGL 2
 * the page keeps its plain background.
 */
export function ContactBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const gl = canvas?.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' })
    if (!canvas || !gl) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let program: WebGLProgram
    try {
      program = gl.createProgram()
      gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, SILK_VERTEX))
      gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, SILK_FRAGMENT))
      gl.linkProgram(program)
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    } catch {
      return
    }
    gl.useProgram(program)
    // One triangle covering the screen.
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, 'aPosition')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const style = getComputedStyle(canvas)
    const colour = (name: string, fallback: string) => rgb(style.getPropertyValue(name).trim() || fallback)
    gl.uniform3fv(gl.getUniformLocation(program, 'uBase'), colour('--silk-base', '#0e1015'))
    gl.uniform3fv(gl.getUniformLocation(program, 'uSheen'), colour('--silk-sheen', '#2a2e38'))
    gl.uniform3fv(gl.getUniformLocation(program, 'uGlow'), colour('--silk-glow', '#ff641c'))
    const uResolution = gl.getUniformLocation(program, 'uResolution')
    const uTime = gl.getUniformLocation(program, 'uTime')
    canvas.dataset.ready = 'true'

    let time = 7
    const draw = () => {
      gl.uniform1f(uTime, time)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const resize = () => {
      canvas.width = Math.max(1, Math.round(window.innerWidth * RESOLUTION))
      canvas.height = Math.max(1, Math.round(window.innerHeight * RESOLUTION))
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(uResolution, canvas.width, canvas.height)
      draw()
    }
    resize()
    window.addEventListener('resize', resize)

    const tick = (_now: number, deltaMs: number) => {
      if (document.hidden) return
      time += (Math.min(deltaMs, 100) / 1000) * SPEED * 10
      draw()
    }
    if (!still) gsap.ticker.add(tick)

    return () => {
      gsap.ticker.remove(tick)
      window.removeEventListener('resize', resize)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      delete canvas.dataset.ready
    }
  }, [])

  return <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
}
