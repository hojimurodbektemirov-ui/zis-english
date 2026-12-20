// Bosh sahifa 3D sahnalari uchun umumiy sahna: renderer, studiya yorug'ligi, sichqoncha paralaksi, tozalash.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

export { THREE }

export function stage(canvas, { fov = 32, z = 9, exposure = 1 } = {}) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = exposure
  const scene = new THREE.Scene()
  const pm = new THREE.PMREMGenerator(renderer)
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture
  pm.dispose()
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 200)
  camera.position.set(0, 0, z)
  const p = { x: 0, y: 0, sx: 0, sy: 0 }
  const move = (e) => { p.x = e.clientX / innerWidth * 2 - 1; p.y = -(e.clientY / innerHeight * 2 - 1) }
  const fit = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix()
  }
  addEventListener('pointermove', move); addEventListener('resize', fit); fit()
  // Ekrandan tashqarida chizilmaydi: telefonda batareya va protsessorni tejaydi
  let seen = true
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting }); io.observe(canvas)
  const jobs = [], clock = new THREE.Clock()
  renderer.setAnimationLoop(() => {
    if (!seen) return
    const t = still ? 2 : clock.getElapsedTime()
    p.sx += (p.x - p.sx) * 0.05; p.sy += (p.y - p.sy) * 0.05
    jobs.forEach((f) => f(t, p))
    renderer.render(scene, camera)
  })
  return {
    scene, camera, still, frame: (f) => jobs.push(f),
    dispose() {
      renderer.setAnimationLoop(null); io.disconnect()
      removeEventListener('pointermove', move); removeEventListener('resize', fit)
      scene.traverse((o) => {
        o.geometry?.dispose()
        ;[o.material].flat().forEach((m) => { if (m) { m.map?.dispose(); m.dispose() } })
      })
      scene.environment?.dispose(); renderer.dispose()
    },
  }
}

// Kanvasga yozilgan matn — 3D sirtlar uchun tekstura.
export function textTexture(lines, { w = 1024, h = 1024, bg = '#fff', fg = '#111' } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, w, h)
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'
  lines.forEach(([text, y, font]) => { x.font = `${font}, sans-serif`; x.fillText(text, w / 2, y, w - 80) })
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8
  return tex
}
