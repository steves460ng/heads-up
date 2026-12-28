/** 인물 둘레의 배경 그림과 식탁, 인물의 발밑 그늘 */
import * as THREE from 'three'
import { TABLE_FAR_EDGE, TABLE_HEIGHT } from './layout.ts'

const TABLE_RADIUS = 5.6
const DEFAULT_EDGE_COLOR = '#5b3d1f'
/** 아주 넓은 화면에서도 비지 않게 배경 그림을 이만큼 이어 붙인다 */
const BACKDROP_REPEAT_X = 1.8
const BACKDROP_REPEAT_Y = 1.5
const SHADOW_IMAGE_SIZE = 128

const textureLoader = new THREE.TextureLoader()

/** 그림을 읽는다 */
export function loadTexture(url: string): THREE.Texture {
  const texture = textureLoader.load(url)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

/** 가운데가 짙은 둥근 그늘을 그린다 */
function drawShadow(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = SHADOW_IMAGE_SIZE
  canvas.height = SHADOW_IMAGE_SIZE
  const context = canvas.getContext('2d')!

  const center = SHADOW_IMAGE_SIZE / 2
  const gradient = context.createRadialGradient(center, center, 4, center, center, 62)
  gradient.addColorStop(0, 'rgba(6,4,6,.85)')
  gradient.addColorStop(0.55, 'rgba(6,4,6,.5)')
  gradient.addColorStop(1, 'rgba(6,4,6,0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, SHADOW_IMAGE_SIZE, SHADOW_IMAGE_SIZE)
  return new THREE.CanvasTexture(canvas)
}

/** 식탁과 테두리, 그 위의 그늘을 놓는다 */
function addTable(scene: THREE.Scene, tableUrl: string, edgeColor: string) {
  const tableMaterial = new THREE.MeshBasicMaterial({ map: loadTexture(tableUrl) })
  const table = new THREE.Mesh(new THREE.CircleGeometry(TABLE_RADIUS, 72), tableMaterial)
  table.rotation.x = -Math.PI / 2
  table.position.set(0, TABLE_HEIGHT, TABLE_FAR_EDGE + TABLE_RADIUS)

  const edgeMaterial = new THREE.MeshBasicMaterial({ color: edgeColor })
  const edge = new THREE.Mesh(new THREE.TorusGeometry(TABLE_RADIUS, 0.09, 8, 96), edgeMaterial)
  edge.rotation.x = -Math.PI / 2
  edge.position.copy(table.position)

  const shadowMaterial = new THREE.MeshBasicMaterial({ map: drawShadow(), transparent: true, depthWrite: false })
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.2), shadowMaterial)
  shadow.rotation.x = -Math.PI / 2
  shadow.position.set(0, TABLE_HEIGHT + 0.01, TABLE_FAR_EDGE + 1.1)

  scene.add(table, edge, shadow)
}

export class Scenery {
  private readonly backdropMaterial = new THREE.MeshBasicMaterial({ color: '#fff' })
  private readonly backdrops = new Map<string, THREE.Texture>()

  constructor(scene: THREE.Scene, tableUrl: string, edgeColor = DEFAULT_EDGE_COLOR) {
    const geometry = new THREE.PlaneGeometry(26 * BACKDROP_REPEAT_X, 14.6 * BACKDROP_REPEAT_Y)
    const backdrop = new THREE.Mesh(geometry, this.backdropMaterial)
    backdrop.position.set(0, 2.6, -6)
    scene.add(backdrop)
    addTable(scene, tableUrl, edgeColor)
  }

  /** 배경 그림을 바꾼다. 한 번 읽은 그림은 다시 읽지 않는다 */
  showBackdrop(url: string) {
    const texture = this.backdrops.get(url) ?? this.loadBackdrop(url)
    this.backdropMaterial.map = texture
    this.backdropMaterial.needsUpdate = true
  }

  /** 배경을 어둡게 누른다. 0이면 원래 밝기 */
  setDimness(dimness: number) {
    this.backdropMaterial.color.setScalar(1 - dimness)
  }

  /** 그림 바깥을 거울처럼 이어 붙인 배경을 읽는다 */
  private loadBackdrop(url: string): THREE.Texture {
    const texture = loadTexture(url)
    texture.wrapS = THREE.MirroredRepeatWrapping
    texture.wrapT = THREE.MirroredRepeatWrapping
    texture.repeat.set(BACKDROP_REPEAT_X, BACKDROP_REPEAT_Y)
    texture.offset.set((1 - BACKDROP_REPEAT_X) / 2, (1 - BACKDROP_REPEAT_Y) / 2)
    this.backdrops.set(url, texture)
    return texture
  }
}
