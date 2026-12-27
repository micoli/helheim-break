import * as THREE from 'three'
import { CLASS_NAMES, CLASSES, type ClassName } from '../shared/world/classes.ts'
import type { WornSlot } from '../shared/world/equipment.ts'
import { WEAPON_NAMES, type WeaponName } from '../shared/world/weapons.ts'
import { Figure } from './figure.ts'
import { HERO_MODELS } from './looks.ts'
import { loadModel } from './models.ts'
import { PERSON } from './person.ts'

export type PreviewName = ClassName | WeaponName | WornSlot

interface Subject {
  object: THREE.Object3D
  // What to show, all of it when absent.
  frame?: THREE.Box3
  // Above 1, what is far from the middle is left out.
  zoom?: number
  // Of the middle, in shares of the size, from the centre.
  shift?: readonly [number, number]
  dispose?: () => void
}

const SIZE = 320
const MARGIN = 1.08
// A hero, whatever sticks out of their weapon.
const HERO_FRAME = new THREE.Box3(new THREE.Vector3(-0.5, 0, -0.3), new THREE.Vector3(0.5, 1.85, 0.3))
const VIEW = 22

// How far below the horizon a weapon points in its model, in degrees, and how closely its head is shown.
const LAID: Record<WeaponName, { droop: number; zoom?: number }> = {
  sword: { droop: 35 },
  axe: { droop: 0, zoom: 1.5 },
  daggers: { droop: 40 },
  bow: { droop: 0 },
  'rune-staff': { droop: 0, zoom: 1.6 },
  spear: { droop: 0, zoom: 1.8 },
}

const isWeapon = (name: PreviewName): name is WeaponName => WEAPON_NAMES.includes(name as WeaponName)
const isClass = (name: PreviewName): name is ClassName => CLASS_NAMES.includes(name as ClassName)

const heroOf = async (name: ClassName): Promise<Subject> => {
  const figure = new Figure(HERO_MODELS[name], PERSON, 1, CLASSES[name].weapons[0])
  await figure.ready
  figure.pose(
    { x: 0, y: 0 },
    Math.PI / 2 - 0.35,
    false,
    { stance: 'fight', progress: 0, mirrored: false, gait: 'walk', fierce: false },
    0,
    0,
  )
  return { object: figure.group, frame: HERO_FRAME, dispose: () => figure.dispose() }
}

// Pointing to the upper right.
const weaponOf = async (name: WeaponName): Promise<Subject> => {
  const { droop, zoom = 1 } = LAID[name]
  const model = (await loadModel(name)).clone()
  model.rotation.y = Math.PI / 2
  const laid = new THREE.Group().add(model)
  laid.rotation.z = THREE.MathUtils.degToRad(45 + droop)
  const object = new THREE.Group().add(laid)
  if (name === 'daggers') {
    const other = new THREE.Group().add(laid.clone())
    other.scale.x = -1
    other.position.z = -0.08
    object.add(other)
  }
  object.rotation.y = -0.3
  const aside = (1 - 1 / zoom) / 2
  return { object, zoom, shift: [aside, aside] }
}

const pieceOf = async (name: WornSlot): Promise<Subject> => {
  const object = (await loadModel(name)).clone()
  object.rotation.set(0.2, name === 'boots' ? -0.8 : -0.4, 0)
  return { object }
}

const subjectOf = (name: PreviewName): Promise<Subject> => {
  if (isClass(name)) return heroOf(name)
  return isWeapon(name) ? weaponOf(name) : pieceOf(name)
}

const draw = (renderer: THREE.WebGLRenderer, { object, frame, zoom = 1, shift: [right, up] = [0, 0] }: Subject): string => {
  const scene = new THREE.Scene()
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.6)
  sun.position.set(-1.5, 2.5, 3)
  scene.add(object, sun, new THREE.HemisphereLight(0xcfe2ff, 0x4a4038, 1.7))
  scene.updateMatrixWorld(true)
  const box = frame ?? new THREE.Box3().setFromObject(object, true)
  const [centre, size] = [box.getCenter(new THREE.Vector3()), box.getSize(new THREE.Vector3())]
  const span = Math.max(size.x, size.y) * MARGIN
  const shown = span / zoom
  const camera = new THREE.PerspectiveCamera(VIEW, 1, 0.01, 100)
  const away = shown / 2 / Math.tan(THREE.MathUtils.degToRad(VIEW / 2)) + size.z / 2
  camera.position.set(centre.x + right * span, centre.y + up * span, centre.z + away)
  renderer.render(scene, camera)
  return renderer.domElement.toDataURL()
}

const drawn = new Map<PreviewName, Promise<string>>()
let renderer: THREE.WebGLRenderer | null = null
let waiting = 0

// Browsers only allow a few of them at once, hence a single one, given back as soon as it is idle.
const release = () => {
  if (--waiting > 0) return
  renderer?.dispose()
  renderer?.forceContextLoss()
  renderer = null
}

const make = async (name: PreviewName): Promise<string> => {
  waiting++
  try {
    const subject = await subjectOf(name)
    if (!renderer) {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
      renderer.setSize(SIZE, SIZE, false)
    }
    const picture = draw(renderer, subject)
    subject.dispose?.()
    return picture
  } finally {
    release()
  }
}

// A picture of a model as seen in the game, as an address for an image.
export const previewOf = (name: PreviewName): Promise<string> => {
  const known = drawn.get(name)
  if (known) return known
  const made = make(name)
  drawn.set(name, made)
  // Such as a model that could not be loaded: tried again the next time.
  made.catch(() => drawn.delete(name))
  return made
}
