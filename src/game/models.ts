import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const loader = new GLTFLoader()
const cache = new Map<string, Promise<THREE.Object3D>>()

export const meshesOf = (object: THREE.Object3D): THREE.Mesh[] => {
  const meshes: THREE.Mesh[] = []
  object.traverse((child) => {
    if (child instanceof THREE.Mesh) meshes.push(child)
  })
  return meshes
}

// Cheaper to shade than the material of the file, for phones.
const lighten = (object: THREE.Object3D): void => {
  let shared: THREE.MeshLambertMaterial | null = null
  for (const mesh of meshesOf(object)) {
    const { map, emissiveMap } = mesh.material as THREE.MeshStandardMaterial
    shared ??= new THREE.MeshLambertMaterial({ map, emissiveMap, emissive: emissiveMap ? 0xffffff : 0x000000 })
    mesh.material = shared
  }
}

// The shared model: whoever changes it must clone it first.
export const loadModel = (name: string): Promise<THREE.Object3D> => {
  const cached = cache.get(name)
  if (cached) return cached
  const model = loader.loadAsync(`${import.meta.env.BASE_URL}models/${name}.glb`).then(({ scene, animations }) => {
    lighten(scene)
    scene.animations = animations
    scene.updateMatrixWorld(true)
    return scene
  })
  cache.set(name, model)
  // The next one to ask tries again.
  model.catch(() => cache.delete(name))
  return model
}
