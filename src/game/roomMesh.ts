import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { distance, type Point } from '../shared/geometry/polygon.ts'
import { edgesOf, type Segment, withoutOpenings } from '../shared/geometry/segment.ts'
import { inwardsOf, type Room } from '../shared/room/compile.ts'
import { ChestMesh } from './chestMesh.ts'
import { DoorMesh } from './doorMesh.ts'
import { loadModel, meshesOf } from './models.ts'
import { groundShapes } from './outline.ts'
import { surfaceMaterial } from './surfaces.ts'

// Walls behind the room stand whole, those in front are cut low to hide nobody.
const WALL = { tall: 2.8, low: 0.35, half: 0.16 }
const BLOCK_HEIGHT = 1.25
// How far down the light goes.
const DEPTH = { cliff: 2.6, pit: 1.7 }
const COLOURS = { wall: 0x5d5869, block: 0x777084, cliff: 0x34303d, pit: 0x2c2733, abyss: 0x0b0a10 }

const boxAlong = ({ a, b }: Segment, height: number, half: number) => {
  const box = new THREE.BoxGeometry(distance(a, b) + half * 2, height, half * 2)
  box.rotateY(-Math.atan2(b.y - a.y, b.x - a.x))
  return box.translate((a.x + b.x) / 2, height / 2, (a.y + b.y) / 2)
}

// A cliff that fades into the dark as it goes down.
const cliffs = (edges: Segment[], kind: keyof typeof DEPTH): THREE.Mesh => {
  const [lit, dark] = [new THREE.Color(COLOURS[kind]), new THREE.Color(COLOURS.abyss)]
  const depth = DEPTH[kind]
  const [positions, colours]: [number[], number[]] = [[], []]
  for (const { a, b } of edges) {
    const corners = [
      [a, 0],
      [b, 0],
      [b, -depth],
      [a, 0],
      [b, -depth],
      [a, -depth],
    ] as const
    for (const [{ x, y }, height] of corners) {
      positions.push(x, height, y)
      const { r, g, b: blue } = height ? dark : lit
      colours.push(r, g, blue)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3))
  return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }))
}

const block = (points: Point[]) => {
  const shape = new THREE.Shape(points.map(({ x, y }) => new THREE.Vector2(x, -y)))
  return new THREE.ExtrudeGeometry(shape, { depth: BLOCK_HEIGHT, bevelEnabled: false }).rotateX(-Math.PI / 2)
}

const solid = (geometries: THREE.BufferGeometry[], color: number): THREE.Mesh[] => {
  if (!geometries.length) return []
  const mesh = new THREE.Mesh(mergeGeometries(geometries), new THREE.MeshLambertMaterial({ color }))
  mesh.castShadow = true
  mesh.receiveShadow = true
  return [mesh]
}

export class RoomMesh {
  readonly group = new THREE.Group()
  readonly doors: DoorMesh[]
  readonly chest: ChestMesh | null

  constructor(room: Room, onReady: () => void) {
    const ground = new THREE.Mesh(
      new THREE.ShapeGeometry(groundShapes(room.outline, room.pits)).rotateX(-Math.PI / 2),
      surfaceMaterial(room.json.ground),
    )
    ground.receiveShadow = true
    this.doors = room.doors.map((door) => new DoorMesh(door))
    this.chest = room.json.chest && new ChestMesh(room.json.chest)
    const walls = room.outline.flatMap((edge) => {
      const { x, y } = inwardsOf(room.floors, edge)
      const height = x + y > 0.1 ? WALL.tall : WALL.low
      return withoutOpenings(edge, room.doors).map((piece) => boxAlong(piece, height, WALL.half))
    })
    this.group.add(
      ground,
      cliffs(room.outline, 'cliff'),
      cliffs(room.pits.flatMap(edgesOf), 'pit'),
      ...solid(walls, COLOURS.wall),
      ...solid(room.blocks.map(block), COLOURS.block),
      ...this.doors.map(({ group }) => group),
      ...(this.chest ? [this.chest.group] : []),
    )
    void Promise.all([...room.json.props.map((prop) => this.place(prop)), this.chest?.ready]).then(onReady)
  }

  private async place({ model, at: [x, y], turn }: Room['json']['props'][number]): Promise<void> {
    const prop = (await loadModel(model)).clone()
    prop.position.set(x, 0, y)
    prop.rotation.y = -turn
    for (const mesh of meshesOf(prop)) {
      mesh.castShadow = true
      mesh.receiveShadow = true
      // Their geometry and material belong to the shared model.
      mesh.userData.shared = true
    }
    this.group.add(prop)
  }

  dispose(): void {
    this.group.removeFromParent()
    this.chest?.dispose()
    this.group.traverse((object) => {
      if (!(object instanceof THREE.Mesh) || object.userData.shared) return
      object.geometry.dispose()
      ;(object.material as THREE.Material).dispose()
    })
  }
}
