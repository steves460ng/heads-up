/** 붓으로 칠한 듯한 재질과 먹선, 불꽃의 셰이더 */
import * as THREE from 'three'

/** 인물의 재질이 함께 쓰는 값. 무대가 매 프레임 바꾼다 */
export interface PaintUniforms extends Record<string, THREE.IUniform> {
  /** 앞빛, 그늘의 빛, 뒤에서 비치는 빛, 불꽃의 빛 */
  key: THREE.IUniform<THREE.Color>
  fill: THREE.IUniform<THREE.Color>
  rim: THREE.IUniform<THREE.Color>
  fire: THREE.IUniform<THREE.Color>
  /** 불꽃이 비치는 정도, 맞았을 때의 번쩍임, 쓰러졌을 때의 어둠 */
  heat: THREE.IUniform<number>
  hit: THREE.IUniform<number>
  fade: THREE.IUniform<number>
  time: THREE.IUniform<number>
}

export interface FlameUniforms extends Record<string, THREE.IUniform> {
  time: THREE.IUniform<number>
  /** 솟은 정도. 0이면 꺼진 불 */
  amount: THREE.IUniform<number>
  /** 불꽃마다 다르게 일렁이게 하는 값 */
  seed: THREE.IUniform<number>
  color: THREE.IUniform<THREE.Color>
  coreColor: THREE.IUniform<THREE.Color>
}

/** 먹선의 굵기 */
const INK_WIDTH = 0.0058

const NOISE = `
float hash(vec3 point) {
  point = fract(point * .3183099 + .1);
  point *= 17.;
  return fract(point.x * point.y * point.z * (point.x + point.y + point.z));
}

float noise(vec3 point) {
  vec3 corner = floor(point);
  vec3 blend = fract(point);
  blend = blend * blend * (3. - 2. * blend);
  return mix(
    mix(
      mix(hash(corner), hash(corner + vec3(1, 0, 0)), blend.x),
      mix(hash(corner + vec3(0, 1, 0)), hash(corner + vec3(1, 1, 0)), blend.x),
      blend.y
    ),
    mix(
      mix(hash(corner + vec3(0, 0, 1)), hash(corner + vec3(1, 0, 1)), blend.x),
      mix(hash(corner + vec3(0, 1, 1)), hash(corner + vec3(1, 1, 1)), blend.x),
      blend.y
    ),
    blend.z
  );
}`

const PAINT_VERTEX = `
attribute vec2 glowShade;
varying vec3 vNormal, vWorld, vLocal, vColor;
varying vec2 vGlowShade;

void main() {
  vLocal = position;
  vColor = color;
  vGlowShade = glowShade;
  vNormal = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position, 1.);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`

const PAINT_FRAGMENT = `${NOISE}

uniform vec3 key, fill, rim, fire;
uniform float heat, hit, fade, time;
varying vec3 vNormal, vWorld, vLocal, vColor;
varying vec2 vGlowShade;

void main() {
  float glow = vGlowShade.x;
  float openness = vGlowShade.y;
  vec3 view = normalize(cameraPosition - vWorld);

  // 붓 자국
  float brush = noise(vLocal * vec3(9., 26., 9.)) * .6 + noise(vLocal * vec3(31., 14., 31.)) * .4 - .5;
  vec3 wobble = vec3(noise(vLocal * 11.), noise(vLocal * 11. + 7.), noise(vLocal * 11. + 13.)) - .5;
  vec3 normal = normalize(vNormal + wobble * .34);

  // 빛을 네 단으로 끊고 경계를 붓 자국만큼 흔든다
  vec3 light = normalize(vec3(-.62, .72, .62));
  float lit = dot(normal, light) * .5 + .5;
  lit = lit * mix(.55, 1., openness) + brush * .13;
  float steps = smoothstep(.36, .43, lit) * .34 + smoothstep(.56, .62, lit) * .36 + smoothstep(.78, .84, lit) * .3;
  vec3 pigment = vColor * (1. + brush * .28);
  vec3 shadow = pigment * fill * mix(.55, 1., openness);
  vec3 result = mix(shadow, pigment * key, steps);

  // 반짝임
  float gloss = pow(max(dot(reflect(-light, normal), view), 0.), 22.);
  result += key * smoothstep(.35, .6, gloss + brush * .2) * .12 * openness;

  // 뒤에서 비치는 테두리 빛
  float edge = pow(1. - max(dot(normal, view), 0.), 2.4) * smoothstep(-.1, .6, normal.x * .9 + normal.y * .35);
  result += rim * smoothstep(.22, .42, edge + brush * .12) * openness;

  // 아래에서 올라오는 불빛
  float below = max(-normal.y * .8 + abs(normal.x) * .35, 0.) * smoothstep(1.9, -1.4, vWorld.y);
  float flicker = .42 + .08 * sin(time * 13. + vWorld.x * 3.);
  result += fire * smoothstep(.12, .3, below + brush * .2) * heat * flicker * openness;

  result = mix(result, vColor * 1.9, glow);
  result = mix(result, vec3(1., .93, .82), hit * .7);
  result = mix(result, vec3(.02, .025, .03), fade);
  gl_FragColor = vec4(result, 1.);
  #include <colorspace_fragment>
}`

const INK_VERTEX = `
uniform float inkWidth;

void main() {
  vec4 point = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  vec3 direction = normalize(mat3(projectionMatrix) * normalMatrix * normal);
  point.xy += direction.xy * inkWidth * point.w;
  gl_Position = point;
}`

const INK_FRAGMENT = 'void main() { gl_FragColor = vec4(.028, .02, .022, 1.); }'

const FLAME_VERTEX = `
varying vec2 vPoint;

void main() {
  vPoint = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`

const FLAME_FRAGMENT = `
uniform float time, amount, seed;
uniform vec3 color, coreColor;
varying vec2 vPoint;

float hash(vec2 point) {
  return fract(sin(dot(point, vec2(127.1, 311.7))) * 43758.5);
}

float noise(vec2 point) {
  vec2 corner = floor(point);
  vec2 blend = fract(point);
  blend = blend * blend * (3. - 2. * blend);
  return mix(
    mix(hash(corner), hash(corner + vec2(1, 0)), blend.x),
    mix(hash(corner + vec2(0, 1)), hash(corner + vec2(1, 1)), blend.x),
    blend.y
  );
}

void main() {
  float height = vPoint.y / max(amount, .001);
  float slowWave = noise(vec2(vPoint.x * 3.2 + seed, vPoint.y * 2.4 - time * 1.7));
  float fastWave = noise(vec2(vPoint.x * 8. + seed, vPoint.y * 5. - time * 3.1));
  float wave = slowWave * .6 + fastWave * .4;

  // 위로 갈수록 크게 휘고 혀처럼 갈라진다
  float across = (vPoint.x - .5) * 2.;
  across += (wave - .5) * (.25 + 1.1 * vPoint.y);
  float tongue = .8 + .2 * sin(vPoint.x * 13. + seed + wave * 3.);
  float strength = (1.12 - across * across * 1.35) * tongue - height * .95 + (wave - .5) * .9;
  strength *= smoothstep(0., .22, vPoint.y) * smoothstep(1., .8, vPoint.y);

  float outer = smoothstep(.04, .13, strength);
  float middle = smoothstep(.27, .34, strength);
  float core = smoothstep(.52, .6, strength);
  vec3 result = mix(color * .62, color, middle);
  result = mix(result, coreColor, core);
  gl_FragColor = vec4(result, outer * (.5 + .5 * middle) * smoothstep(0., .05, amount));
  #include <colorspace_fragment>
}`

/** 붓으로 칠한 듯한 재질을 만든다 */
export function createPaintMaterial(uniforms: PaintUniforms) {
  return new THREE.ShaderMaterial({
    uniforms,
    vertexColors: true,
    vertexShader: PAINT_VERTEX,
    fragmentShader: PAINT_FRAGMENT,
  })
}

/** 먹선을 만든다. 조금 부풀린 뒷면만 그려 테두리로 보이게 한다 */
export function createInkMaterial(width = INK_WIDTH) {
  return new THREE.ShaderMaterial({
    uniforms: { inkWidth: { value: width } },
    side: THREE.BackSide,
    vertexShader: INK_VERTEX,
    fragmentShader: INK_FRAGMENT,
  })
}

/** 불꽃 하나의 재질을 만든다 */
export function createFlameMaterial(uniforms: FlameUniforms) {
  return new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: FLAME_VERTEX,
    fragmentShader: FLAME_FRAGMENT,
  })
}
