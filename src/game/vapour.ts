import * as THREE from 'three'
import type { Shape } from '../shared/world/rules.ts'
import { NOISE } from './noise.ts'

type Line = Extract<Shape, { kind: 'line' }>

// How far the wisps go beyond the line, in shares of its width, then past its ends.
const WIDER = 2
const LONGER = 0.4

const VERTEX = `
  uniform vec2 size;
  varying vec2 vAt;
  void main() {
    vAt = vec2(position.x * (size.x + ${(LONGER * 2).toFixed(1)}) - ${LONGER.toFixed(1)}, position.z * size.y * ${WIDER.toFixed(1)});
    gl_Position = projectionMatrix * modelViewMatrix * vec4(vAt.x, 0.0, vAt.y, 1.0);
  }`

const FRAGMENT = `
  uniform vec2 size;
  uniform vec3 color;
  uniform float opacity;
  uniform float done;
  uniform float time;
  varying vec2 vAt;
  ${NOISE}
  void main() {
    float wisps = 0.6 * noise(vec2(vAt.x * 1.3 - time * 1.6, vAt.y * 2.6)) + 0.4 * noise(vec2(vAt.x * 3.1 - time * 2.7, vAt.y * 5.0 + 20.0));
    float sway = (noise(vec2(vAt.x * 0.9 - time * 0.8, 7.0)) - 0.5) * 0.6;
    float aside = abs(vAt.y / size.y * 2.0 + sway) + (wisps - 0.5) * 1.3;
    float body = 1.0 - smoothstep(0.2, 1.35, aside);
    float ends = smoothstep(-${LONGER.toFixed(1)}, 0.3, vAt.x) * (1.0 - smoothstep(size.x - 0.3, size.x + ${LONGER.toFixed(1)}, vAt.x));
    float front = done * (size.x + 0.5);
    float filled = 1.0 - smoothstep(front - 0.5, front, vAt.x + (wisps - 0.5) * 0.8);
    gl_FragColor = vec4(color, opacity * body * ends * (0.3 + 0.6 * filled) * (0.35 + 0.95 * smoothstep(0.2, 0.75, wisps)));
    #include <colorspace_fragment>
  }`

const plane = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0.5, 0, 0)

// A line about to be struck, as a trail of smoke that thickens from its start until it lands.
export class Vapour {
  private readonly uniforms = {
    size: { value: new THREE.Vector2(1, 1) },
    color: { value: new THREE.Color() },
    opacity: { value: 1 },
    done: { value: 0 },
    time: { value: 0 },
  }
  private readonly material = new THREE.ShaderMaterial({
    uniforms: this.uniforms,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    depthWrite: false,
  })
  readonly mesh = new THREE.Mesh(plane, this.material)

  constructor() {
    // Its size is only known to the shader.
    this.mesh.frustumCulled = false
  }

  show({ length, width }: Line, color: number, opacity: number, done: number, time: number): void {
    this.uniforms.size.value.set(length, width)
    this.uniforms.color.value.setHex(color)
    this.uniforms.opacity.value = opacity
    this.uniforms.done.value = done
    this.uniforms.time.value = time
  }

  dispose(): void {
    this.material.dispose()
  }
}
