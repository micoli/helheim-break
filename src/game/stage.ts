import * as THREE from 'three'
import { T } from '../i18n/texts.ts'
import type { Point } from '../shared/geometry/polygon.ts'
import type { Room } from '../shared/room/compile.ts'
import { stretchOf } from '../shared/world/bosses.ts'
import { COMBINATIONS, type CombinationName } from '../shared/world/elements.ts'
import { APPEAR_SECONDS, moveOf } from '../shared/world/rules.ts'
import type { DoorOffer } from '../shared/world/run.ts'
import type { Enemy, GameEvent, World } from '../shared/world/state.ts'
import { statsOf } from '../shared/world/stats.ts'
import { ARMS } from './arms.ts'
import { Arrows } from './arrows.ts'
import { heroAttitude } from './attitudes.ts'
import { Circles } from './circles.ts'
import { createFoe } from './createFoe.ts'
import type { Projected } from './edge.ts'
import { ELEMENT_LOOKS } from './elementLooks.ts'
import { ElementMark } from './elementMark.ts'
import { Figure } from './figure.ts'
import type { Foe } from './foe.ts'
import { HealthBar } from './healthBar.ts'
import { HERO_MODELS, lookOf } from './looks.ts'
import { Marks } from './marks.ts'
import { type NumberSize, Numbers } from './numbers.ts'
import { PERSON } from './person.ts'
import { Resolution } from './resolution.ts'
import { RoomMesh } from './roomMesh.ts'
import { type Scenery, sceneryOf } from './scenery.ts'
import { Shots } from './shots.ts'
import { Sparks } from './sparks.ts'
import { Trails } from './trails.ts'
import { ELEVATION, YAW } from './view.ts'
import { LEFT, Warnings } from './warnings.ts'

const FOV = 26
// How much of the ground is in view from top to bottom, on a wide screen.
const SPAN = 12.5
// Narrower screens see from further away: less from side to side, but more from top to bottom.
const WIDE = 1.55
const STEP_BACK = 0.65
// The share of a tall screen left free under the hero for the thumbs.
const THUMBS = 0.07
// How much the view leans from the hero to the centre of the room.
const LEAN = 0.22
const AIM_HEIGHT = 0.9
const FALLEN_SECONDS = 1.1
const EYES_SECONDS = 0.3
// Beyond this in a step, someone was thrown or teleported there.
const JUMP = 1.5
const SHIELD = 0xebcb94

interface Fighter {
  figure: Foe
  bar: HealthBar
  mark: ElementMark
}
interface Fallen {
  figure: Foe
  at: Point
  facing: number
  age: number
}
type Places = Map<string, Point>

type Hit = Extract<GameEvent, { type: 'enemy-hit' }>

const hitColor = ({ critical, strong, source }: Hit): string => {
  if (source === 'burn') return ELEMENT_LOOKS.fire.color
  if (critical) return '#ff8a3d'
  return strong ? '#ffd166' : '#ffffff'
}
const sizeOf = ({ critical, strong }: Hit): NumberSize => {
  if (critical) return 'huge'
  return strong ? 'big' : 'small'
}

const placesOf = ({ heroes, enemies }: World): Places =>
  new Map([
    ...heroes.map(({ x, y }, i): [string, Point] => [`hero-${i}`, { x, y }]),
    ...enemies.map(({ id, x, y }): [string, Point] => [`enemy-${id}`, { x, y }]),
  ])

export class Stage {
  private readonly canvas: HTMLCanvasElement
  private readonly renderer: THREE.WebGLRenderer
  private readonly scene = new THREE.Scene()
  private readonly camera = new THREE.PerspectiveCamera(FOV, 1, 1, 120)
  private readonly raycaster = new THREE.Raycaster()
  private readonly sun = new THREE.DirectionalLight()
  private readonly sky = new THREE.HemisphereLight()
  private readonly background = new THREE.Color()
  private readonly resolution: Resolution
  private readonly resizing: ResizeObserver
  private readonly heroes: Figure[] = []
  private readonly fighters = new Map<number, Fighter>()
  private fallen: Fallen[] = []
  private readonly warnings = new Warnings()
  readonly marks = new Marks()
  private readonly numbers = new Numbers()
  private readonly sparks = new Sparks()
  private readonly trails = new Trails()
  private readonly shots = new Shots()
  private readonly arrows = new Arrows()
  private readonly circles = new Circles()
  private readonly focus = new THREE.Vector3()
  private readonly right = new THREE.Vector3(Math.cos(YAW), 0, -Math.sin(YAW))
  private readonly centre = new THREE.Vector3()
  private room: RoomMesh | null = null
  private floor = 1
  private before: Places = new Map()
  private time = 0
  private shake = 0
  private isChestWaiting = false

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
    this.renderer.shadowMap.enabled = true
    // Only the room casts shadows, which are drawn once.
    this.renderer.shadowMap.autoUpdate = false
    this.scene.background = this.background
    this.sun.castShadow = true
    this.sun.shadow.mapSize.set(1024, 1024)
    this.sun.shadow.bias = -0.002
    this.scene.add(this.sky, this.sun, this.sun.target)
    this.scene.add(this.warnings.group, this.numbers.group, this.sparks.mesh, this.trails.group)
    this.scene.add(this.shots.mesh, this.arrows.mesh, this.circles.group)
    this.resolution = new Resolution(this.renderer)
    this.resizing = new ResizeObserver(() => this.resize())
    this.resizing.observe(canvas)
    this.resize()
  }

  private resize(): void {
    const { clientWidth, clientHeight } = this.canvas
    if (!clientWidth || !clientHeight) return
    this.renderer.setSize(clientWidth, clientHeight, false)
    this.camera.aspect = clientWidth / clientHeight
    const lift = clientHeight > clientWidth ? clientHeight * THUMBS : 0
    this.camera.setViewOffset(clientWidth, clientHeight, 0, lift, clientWidth, clientHeight)
  }

  enter(room: Room, world: World): void {
    this.room?.dispose()
    this.clear()
    this.isChestWaiting = false
    this.floor = world.fight.floor
    const scenery = sceneryOf(stretchOf(this.floor))
    this.room = new RoomMesh(room, scenery, () => {
      this.renderer.shadowMap.needsUpdate = true
    })
    this.scene.add(this.room.group)
    this.frame(room)
    this.light(scenery)
    for (const { class: name, weapon } of world.heroes) {
      const figure = new Figure(HERO_MODELS[name], PERSON, 1, weapon)
      this.heroes.push(figure)
      this.scene.add(figure.group)
    }
    this.before = placesOf(world)
    this.focus.set(world.heroes[0]!.x, 0, world.heroes[0]!.y).lerp(this.centre, LEAN)
    this.renderer.shadowMap.needsUpdate = true
  }

  private light({ light: { sun, sky }, colours }: Scenery): void {
    this.background.setHex(colours.abyss)
    this.sun.color.setHex(sun.color)
    this.sun.intensity = sun.intensity
    this.sky.color.setHex(sky.above)
    this.sky.groundColor.setHex(sky.below)
    this.sky.intensity = sky.intensity
  }

  private frame({ floors }: Room): void {
    const box = new THREE.Box2().setFromPoints(floors.flat().map(({ x, y }) => new THREE.Vector2(x, y)))
    const centre = box.getCenter(new THREE.Vector2())
    const reach = box.getSize(new THREE.Vector2()).length() / 2 + 2
    this.centre.set(centre.x, 0, centre.y)
    this.sun.target.position.copy(this.centre)
    this.sun.position.set(centre.x + 9, 24, centre.y - 10)
    Object.assign(this.sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, far: 70 })
    this.sun.shadow.camera.updateProjectionMatrix()
  }

  openDoors(offers: readonly (DoorOffer | null)[]): void {
    this.room?.doors.forEach((door, i) => door.show(offers[i] ?? null))
    this.isChestWaiting = true
  }

  openChest({ x, y }: Point): void {
    this.trails.ring({ x, y }, 1.8, SHIELD)
    this.sparks.burst({ x, y }, 30, SHIELD, 6)
  }

  // To call before each step of the world, whose moves are then drawn little by little.
  remember(world: World): void {
    this.before = placesOf(world)
  }

  tell(events: readonly GameEvent[]): void {
    for (const event of events) this.react(event)
  }

  private react(event: GameEvent): void {
    switch (event.type) {
      case 'swing':
        this.shake = Math.max(this.shake, ARMS[event.weapon].blows[event.blow]!.shake)
        return this.trails.swing(event)
      case 'special':
        return this.cast(event)
      case 'pulse':
        return this.circles.pulse(event.id)
      case 'dash':
        return this.sparks.burst(event, 8, 0x9fd8ff, 3)
      case 'marked':
        return this.sparks.burst(event, 5, new THREE.Color(ELEMENT_LOOKS[event.element].color).getHex(), 3)
      case 'combined':
        return this.combine(event, event.kind)
      case 'leapt':
        return this.trails.streak(event, event.to, 0.4, new THREE.Color(ELEMENT_LOOKS.fire.color).getHex())
      case 'absorbed':
        this.shake = Math.max(this.shake, 0.15)
        this.trails.ring(event, 1.4, SHIELD)
        return this.sparks.burst(event, 14, SHIELD)
      case 'enemy-hit':
        if (event.source === 'burn') return this.numbers.add(event, event.damage, hitColor(event), 'small')
        this.fighters.get(event.id)?.figure.hit()
        this.numbers.add(event, event.damage, hitColor(event), sizeOf(event), event.critical ? '!' : '')
        this.shake = Math.max(this.shake, event.strong || event.critical ? 0.16 : 0.05)
        return this.sparks.burst(event, event.strong ? 9 : 5, 0xffd9a0)
      case 'enemy-died':
        this.shake = Math.max(this.shake, event.kind === 'boss' ? 0.8 : 0.12)
        this.sparks.burst(event, event.kind === 'boss' ? 60 : 14, 0xff6a4a, event.kind === 'boss' ? 10 : 6)
        return this.fell(event)
      case 'hero-hit':
        this.heroes[event.hero]?.hit()
        this.shake = Math.max(this.shake, 0.35)
        this.numbers.add(event, event.damage, '#ff6b5e', 'big')
        return this.sparks.burst(event, 10, 0xff4a3a)
      case 'hero-revived':
        return this.trails.ring(event, 3.5, 0x7be08a)
      case 'struck': {
        const { shape } = moveOf(event.move)
        if (shape.kind !== 'circle' && shape.kind !== 'ring') return
        this.shake = Math.max(this.shake, 0.3)
        return this.trails.ring(event, shape.kind === 'ring' ? shape.outer : shape.radius, 0xff6a4a)
      }
      case 'blocked':
        this.trails.ring(event, 0.7, SHIELD)
        return this.sparks.burst(event, 5, SHIELD, 3)
      case 'burst': {
        const { shape, look } = event
        const { border } = LEFT[look]
        this.shake = Math.max(this.shake, 0.12)
        if (shape.kind === 'circle') this.trails.ring(event, shape.radius, border)
        return this.sparks.burst(event, 10, border, 5)
      }
      case 'crashed':
        this.shake = Math.max(this.shake, 0.3)
        return this.sparks.burst(event, 16, 0xb4aea1)
      case 'enraged':
        this.shake = 0.6
        return this.trails.ring(event, 5, 0xff3b52)
    }
  }

  private combine(at: Point, kind: CombinationName): void {
    const combination = COMBINATIONS[kind]
    const [first, second] = combination.elements.map((element) => ELEMENT_LOOKS[element].color) as [string, string]
    const reach = combination.kind === 'shatter' ? combination.radius : 1.5
    this.numbers.say(at, T.combinations[kind].name, first)
    // One ring in the other, each of the colour of an element.
    this.trails.ring(at, reach, new THREE.Color(first).getHex())
    this.trails.ring(at, reach * 0.65, new THREE.Color(second).getHex())
    this.sparks.burst(at, 12, new THREE.Color(second).getHex(), 6)
  }

  private cast(event: Extract<GameEvent, { type: 'special' }>): void {
    if (event.kind === 'fan') return
    this.shake = Math.max(this.shake, event.kind === 'whirl' ? 0.22 : 0.14)
    if (event.kind !== 'flash') return this.trails.ring(event, event.radius, 0xb48cff)
    this.trails.streak(event, event.to, event.radius * 2, 0x9fe8ff)
    this.sparks.burst(event, 8, 0x9fe8ff, 4)
    this.sparks.burst(event.to, 14, 0x9fe8ff, 5)
  }

  private fell({ id, facing, x, y }: Extract<GameEvent, { type: 'enemy-died' }>): void {
    const fighter = this.fighters.get(id)
    if (!fighter) return
    this.fighters.delete(id)
    fighter.bar.dispose()
    fighter.bar.group.removeFromParent()
    fighter.mark.dispose()
    fighter.mark.sprite.removeFromParent()
    this.fallen.push({ figure: fighter.figure, at: { x, y }, facing, age: 0 })
  }

  // `ahead` is the share of a step gone since the last one, from 0 to 1.
  render(world: World, ahead: number, step: number, seconds: number, frame: number): void {
    this.time += seconds
    const placeOf = (key: string, { x, y }: Point): Point => {
      const from = this.before.get(key)
      if (!from || Math.hypot(x - from.x, y - from.y) > JUMP) return { x, y }
      return { x: from.x + (x - from.x) * ahead, y: from.y + (y - from.y) * ahead }
    }
    world.heroes.forEach((hero, i) => {
      const at = placeOf(`hero-${i}`, hero)
      const figure = this.heroes[i]!
      figure.pose(at, hero.facing, hero.moving, heroAttitude(hero, statsOf(hero).haste), this.time, seconds)
      figure.chill(hero.chilled > 0)
      // Blinks while nothing can hurt them.
      figure.fade(hero.safe > 0 && !hero.isDown && Math.floor(this.time * 14) % 2 ? 0.45 : 1)
    })
    for (const enemy of world.enemies) this.drawEnemy(enemy, placeOf(`enemy-${enemy.id}`, enemy), seconds)
    this.drawFallen(seconds)
    this.warnings.update(world.enemies, world.hazards, (enemy) => placeOf(`enemy-${enemy.id}`, enemy), this.time)
    this.room?.update(this.time)
    this.shots.update(world.shots, ahead * step)
    this.arrows.update(world.arrows, ahead * step)
    this.circles.update(world.circles, seconds)
    for (const part of [this.numbers, this.sparks, this.trails]) part.update(seconds)
    for (const door of this.room?.doors ?? []) door.update(this.time, seconds)
    this.room?.chest?.update(this.isChestWaiting && !world.isChestOpen, this.time)
    const hero = placeOf('hero-0', world.heroes[0]!)
    this.follow(hero, seconds)
    const enemyAt = (enemy: Enemy) => this.projected(placeOf(`enemy-${enemy.id}`, enemy))
    this.marks.update(world.enemies, this.projected(hero), enemyAt, this.canvas)
    this.renderer.render(this.scene, this.camera)
    this.resolution.measure(frame)
  }

  private drawEnemy(enemy: Enemy, at: Point, seconds: number): void {
    const { figure, bar, mark } = this.fighters.get(enemy.id) ?? this.addFighter(enemy)
    const { height } = lookOf(enemy, this.floor)
    const sunk = enemy.state === 'appearing' ? height * Math.max(0, 1 - enemy.age / (APPEAR_SECONDS * 0.8)) : 0
    figure.act(enemy, at, this.time, seconds, sunk)
    mark.update(enemy.marks)
    if (enemy.kind !== 'boss') bar.update(enemy.health / enemy.maxHealth, this.right)
  }

  private addFighter(enemy: Enemy): Fighter {
    const look = lookOf(enemy, this.floor)
    const { scale, height } = look
    const fighter = {
      figure: createFoe(look),
      bar: new HealthBar(height * 1.05 + 0.15),
      mark: new ElementMark(height),
    }
    this.fighters.set(enemy.id, fighter)
    fighter.figure.group.add(fighter.bar.group, fighter.mark.sprite)
    this.scene.add(fighter.figure.group)
    this.trails.ring(enemy, 1.1 * scale, 0xff8a5a)
    return fighter
  }

  private drawFallen(seconds: number): void {
    for (const each of this.fallen) {
      each.age += seconds
      each.figure.fall(each.at, each.facing, this.time, seconds)
      each.figure.shine(Math.max(0, 1 - each.age / EYES_SECONDS))
      each.figure.fade(Math.min(1, (FALLEN_SECONDS - each.age) * 2.5))
      if (each.age >= FALLEN_SECONDS) each.figure.dispose()
    }
    this.fallen = this.fallen.filter(({ age }) => age < FALLEN_SECONDS)
  }

  private follow({ x, y }: Point, seconds: number): void {
    this.focus.lerp(new THREE.Vector3(x, 0, y).lerp(this.centre, LEAN), Math.min(1, seconds * 7))
    this.shake *= Math.exp(-9 * seconds)
    const span = SPAN * Math.max(1, WIDE / this.camera.aspect) ** STEP_BACK
    const distance = span / 2 / Math.tan((FOV / 2) * THREE.MathUtils.DEG2RAD)
    const back = Math.cos(ELEVATION) * distance
    const [dx, dy] = [(Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake]
    this.camera.position.set(
      this.focus.x + Math.sin(YAW) * back + dx,
      Math.sin(ELEVATION) * distance + dy,
      this.focus.z + Math.cos(YAW) * back,
    )
    this.camera.lookAt(this.focus.x + dx, 0.6 + dy, this.focus.z)
    this.camera.updateMatrixWorld()
  }

  private projected({ x, y }: Point): Projected {
    const { matrixWorldInverse, projectionMatrix } = this.camera
    const at = new THREE.Vector4(x, AIM_HEIGHT, y, 1).applyMatrix4(matrixWorldInverse).applyMatrix4(projectionMatrix)
    return { x: at.x, y: at.y, w: at.w }
  }

  // The place pointed at, at the height blows are struck.
  groundAt({ x: px, y: py }: Point): Point | null {
    const { left, top, width, height } = this.canvas.getBoundingClientRect()
    this.raycaster.setFromCamera(new THREE.Vector2(((px - left) / width) * 2 - 1, 1 - ((py - top) / height) * 2), this.camera)
    const { origin, direction } = this.raycaster.ray
    if (direction.y >= 0) return null
    const reach = (AIM_HEIGHT - origin.y) / direction.y
    return { x: origin.x + direction.x * reach, y: origin.z + direction.z * reach }
  }

  private clear(): void {
    for (const figure of this.heroes.splice(0)) figure.dispose()
    for (const { figure, bar, mark } of this.fighters.values()) {
      bar.dispose()
      mark.dispose()
      figure.dispose()
    }
    this.fighters.clear()
    for (const { figure } of this.fallen) figure.dispose()
    this.fallen = []
    this.trails.dispose()
    this.circles.dispose()
  }

  dispose(): void {
    this.resizing.disconnect()
    this.clear()
    this.room?.dispose()
    for (const part of [this.warnings, this.numbers, this.sparks, this.shots, this.arrows]) part.dispose()
    this.renderer.dispose()
    // Each floor opens a stage of its own, and browsers only bear a few at a time.
    this.renderer.forceContextLoss()
  }
}
