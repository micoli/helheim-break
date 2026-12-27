import * as THREE from 'three'
import type { Room } from '../shared/room/compile.ts'
import { NOISE } from './noise.ts'
import type { Scenery } from './scenery.ts'
import { INSIDE, OUTSIDE, shroudOf } from './shroud.ts'

// The lower one hides the foot of the cliffs, the upper one softens the edge of the room.
const LAYERS = [
  { height: -1.1, from: 0, thickness: 0.9 },
  { height: 0.42, from: -0.7, thickness: 0.75 },
]
// Beyond what the camera can see from the edge of a room.
const SPREAD = 40

const VERTEX = `
  varying vec2 vAt;
  void main() {
    vAt = position.xz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`

const FRAGMENT = `
  uniform sampler2D shroud;
  uniform vec4 bounds;
  uniform vec3 color;
  uniform float time;
  uniform float from;
  uniform float thickness;
  varying vec2 vAt;
  ${NOISE}
  void main() {
    float out_ = texture2D(shroud, (vAt - bounds.xy) / bounds.zw).r * ${(INSIDE + OUTSIDE).toFixed(1)} - ${INSIDE.toFixed(1)};
    if (out_ <= from) discard;
    vec2 drift = vec2(time * 0.16, time * 0.09);
    float wisps = 0.65 * noise(vAt * 0.42 + drift + from * 9.0) + 0.35 * noise(vAt * 1.15 - drift * 1.7);
    float near = smoothstep(from, from + 1.9, out_ + (wisps - 0.5) * 1.6 * smoothstep(from, from + 0.6, out_));
    // Thins out into the dark.
    float far = 1.0 - 0.6 * smoothstep(3.0, ${OUTSIDE.toFixed(1)}, out_);
    gl_FragColor = vec4(color, near * far * thickness * (0.45 + 0.75 * wisps));
    #include <colorspace_fragment>
  }`

// Fog all around a room, never over where fights take place.
export class Mist {
  readonly group = new THREE.Group()
  private readonly shroud: THREE.DataTexture
  private readonly time = { value: 0 }

  constructor(room: Room, { colours, light }: Scenery) {
    const { left, top, width, depth, columns, rows, values } = shroudOf(room)
    this.shroud = new THREE.DataTexture(values, columns, rows, THREE.RedFormat)
    this.shroud.unpackAlignment = 1
    this.shroud.magFilter = THREE.LinearFilter
    this.shroud.minFilter = THREE.LinearFilter
    this.shroud.needsUpdate = true
    const color = new THREE.Color(colours.cliff).lerp(new THREE.Color(light.sky.above), 0.16)
    for (const { height, from, thickness } of LAYERS) {
      const plane = new THREE.PlaneGeometry(width + SPREAD * 2, depth + SPREAD * 2).rotateX(-Math.PI / 2)
      const material = new THREE.ShaderMaterial({
        uniforms: {
          shroud: { value: this.shroud },
          bounds: { value: new THREE.Vector4(left, top, width, depth) },
          color: { value: color },
          time: this.time,
          from: { value: from },
          thickness: { value: thickness },
        },
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        transparent: true,
        depthWrite: false,
      })
      const mesh = new THREE.Mesh(plane.translate(left + width / 2, 0, top + depth / 2), material)
      mesh.position.y = height
      this.group.add(mesh)
    }
  }

  update(time: number): void {
    this.time.value = time
  }

  dispose(): void {
    this.shroud.dispose()
  }
}
