// 찰흙처럼 형태를 더하고 깎아서(SDF) 3D 메시를 만든다. 외부 모델 파일을 쓰지 않는다.
import * as THREE from 'three'

const rgb = (h) => {
  const c = new THREE.Color(h)
  return [c.r, c.g, c.b]
}
const M = Math

/** 공통 옵션: c 색, k 이어 붙는 부드러움, op add·sub·paint, m 좌우 대칭, e 발광, at·rot·s 변형 */
function prim(dist, o) {
  const p = { d: dist, c: rgb(o.c ?? '#888'), k: o.k ?? 0.08, op: o.op ?? 'add', m: !!o.m, e: o.e ?? 0 }
  if (o.at || o.rot || o.s) {
    const s = o.s ?? [1, 1, 1], ms = M.min(...s), at = o.at ?? [0, 0, 0]
    const r = o.rot ?? [0, 0, 0]
    const e = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...r)).elements
    p.d = (x, y, z) => {
      x -= at[0]; y -= at[1]; z -= at[2]
      return dist((e[0] * x + e[1] * y + e[2] * z) / s[0], (e[4] * x + e[5] * y + e[6] * z) / s[1], (e[8] * x + e[9] * y + e[10] * z) / s[2]) * ms
    }
  }
  return p
}
export const ell = (x, y, z, a, b, c, o = {}) =>
  prim((X, Y, Z) => {
    const u = X / a, v = Y / b, w = Z / c
    const k0 = M.sqrt(u * u + v * v + w * w)
    const k1 = M.sqrt((u / a) ** 2 + (v / b) ** 2 + (w / c) ** 2)
    return k1 < 1e-6 ? -M.min(a, b, c) : (k0 * (k0 - 1)) / k1
  }, { ...o, at: [x, y, z] })
export const cap = (a, b, r1, r2, o = {}) => {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], L = bx * bx + by * by + bz * bz || 1e-9
  return prim((x, y, z) => {
    x -= a[0]; y -= a[1]; z -= a[2]
    const h = M.min(1, M.max(0, (x * bx + y * by + z * bz) / L))
    return M.hypot(x - bx * h, y - by * h, z - bz * h) - (r1 + (r2 - r1) * h)
  }, o)
}
export const box = (x, y, z, a, b, c, r, o = {}) =>
  prim((X, Y, Z) => {
    const u = M.abs(X) - a + r, v = M.abs(Y) - b + r, w = M.abs(Z) - c + r
    return M.hypot(M.max(u, 0), M.max(v, 0), M.max(w, 0)) + M.min(M.max(u, v, w), 0) - r
  }, { ...o, at: [x, y, z] })
export const tor = (x, y, z, R, r, o = {}) =>
  prim((X, Y, Z) => M.hypot(M.hypot(X, Z) - R, Y) - r, { ...o, at: [x, y, z] })
/** 여러 마디로 휘는 관. pts: [x,y,z,r] */
export const tube = (pts, o = {}) => pts.slice(1).map((p, i) => cap(pts[i], p, pts[i][3], p[3], { k: 0.06, ...o }))

const out = [0, 0, 0, 0]
function field(ps, x, y, z, col) {
  let d = 1e3, r = 0, g = 0, b = 0, e = 0
  for (let i = 0; i < ps.length; i++) {
    const p = ps[i], v = p.d(p.m && x < 0 ? -x : x, y, z), k = p.k
    let h
    if (p.op === 'add') {
      h = M.min(1, M.max(0, 0.5 + (0.5 * (d - v)) / k))
      d = d + (v - d) * h - k * h * (1 - h)
    } else if (p.op === 'sub') {
      h = M.min(1, M.max(0, 0.5 - (0.5 * (d + v)) / k))
      d = d + (-v - d) * h + k * h * (1 - h)
    } else {
      if (!col) continue
      h = M.min(1, M.max(0, 0.5 - v / k))
    }
    if (col) {
      h = h * h * (3 - 2 * h)
      r += (p.c[0] - r) * h; g += (p.c[1] - g) * h; b += (p.c[2] - b) * h; e += (p.e - e) * h
    }
  }
  if (col) { out[0] = r; out[1] = g; out[2] = b; out[3] = e }
  return d
}

/** bounds: [x0,y0,z0,x1,y1,z1], cell: 한 칸의 크기. 결과는 색, 발광, 그늘(ao)이 들어간 지오메트리 */
export function mesh(parts, bounds, cell = 0.04) {
  const ps = parts.flat(9)
  const [x0, y0, z0, x1, y1, z1] = bounds
  const B = 6
  const n = [x1 - x0, y1 - y0, z1 - z0].map((v) => M.ceil(v / cell / B) * B + 1)
  const [nx, ny, nz] = n
  const g = new Float32Array(nx * ny * nz).fill(1)
  const id = (i, j, k) => i + nx * (j + ny * k)
  const half = (B / 2) * cell, reach = half * 1.733 * 1.5 + 0.06
  for (let bk = 0; bk < nz - 1; bk += B) for (let bj = 0; bj < ny - 1; bj += B) for (let bi = 0; bi < nx - 1; bi += B) {
    const c = field(ps, x0 + bi * cell + half, y0 + bj * cell + half, z0 + bk * cell + half)
    const far = M.abs(c) > reach
    for (let k = bk; k <= bk + B; k++) for (let j = bj; j <= bj + B; j++) for (let i = bi; i <= bi + B; i++) {
      const q = id(i, j, k)
      if (far) { if (g[q] === 1) g[q] = c > 0 ? 0.999 : -0.999 }
      else g[q] = field(ps, x0 + i * cell, y0 + j * cell, z0 + k * cell)
    }
  }
  const vid = new Int32Array(nx * ny * nz).fill(-1), pos = [], idx = []
  const C = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]]
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let s = 0
    for (let c = 0; c < 8; c++) if (g[id(i + C[c][0], j + C[c][1], k + C[c][2])] < 0) s++
    if (s === 0 || s === 8) continue
    let a = 0, b = 0, c = 0, m = 0
    for (const [p, q] of E) {
      const P = C[p], Q = C[q]
      const u = g[id(i + P[0], j + P[1], k + P[2])], v = g[id(i + Q[0], j + Q[1], k + Q[2])]
      if (u < 0 === v < 0) continue
      const t = u / (u - v)
      a += P[0] + (Q[0] - P[0]) * t; b += P[1] + (Q[1] - P[1]) * t; c += P[2] + (Q[2] - P[2]) * t; m++
    }
    vid[id(i, j, k)] = pos.length / 3
    pos.push(x0 + (i + a / m) * cell, y0 + (j + b / m) * cell, z0 + (k + c / m) * cell)
  }
  const quad = (a, b, c, d, f) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return
    f ? idx.push(a, b, c, a, c, d) : idx.push(a, c, b, a, d, c)
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = g[id(i, j, k)] < 0
    if (a !== g[id(i + 1, j, k)] < 0) quad(vid[id(i, j - 1, k - 1)], vid[id(i, j, k - 1)], vid[id(i, j, k)], vid[id(i, j - 1, k)], a)
    if (a !== g[id(i, j + 1, k)] < 0) quad(vid[id(i - 1, j, k - 1)], vid[id(i - 1, j, k)], vid[id(i, j, k)], vid[id(i, j, k - 1)], a)
    if (a !== g[id(i, j, k + 1)] < 0) quad(vid[id(i - 1, j - 1, k)], vid[id(i, j - 1, k)], vid[id(i, j, k)], vid[id(i - 1, j, k)], a)
  }
  const N = pos.length / 3, nor = new Float32Array(N * 3), col = new Float32Array(N * 3), ex = new Float32Array(N * 2)
  const h = cell * 0.6
  for (let i = 0; i < N; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]
    let a = field(ps, x + h, y, z) - field(ps, x - h, y, z), b = field(ps, x, y + h, z) - field(ps, x, y - h, z), c = field(ps, x, y, z + h) - field(ps, x, y, z - h)
    const l = M.hypot(a, b, c) || 1
    a /= l; b /= l; c /= l
    nor.set([a, b, c], i * 3)
    let o = 0
    for (const s of [0.06, 0.14, 0.28]) o += M.max(0, s - field(ps, x + a * s, y + b * s, z + c * s)) / s
    field(ps, x, y, z, true)
    col.set([out[0], out[1], out[2]], i * 3)
    ex[i * 2] = out[3]
    ex[i * 2 + 1] = 1 - M.min(1, o / 2.1)
  }
  const G = new THREE.BufferGeometry()
  G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  G.setAttribute('normal', new THREE.BufferAttribute(nor, 3))
  G.setAttribute('color', new THREE.BufferAttribute(col, 3))
  G.setAttribute('ex', new THREE.BufferAttribute(ex, 2))
  G.setIndex(idx)
  return G
}

const NOISE = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`

/** 붓으로 칠한 듯한 재질. 빛을 네 단으로 끊고 경계를 붓 자국처럼 흔든다 */
export function paintMaterial(u) {
  return new THREE.ShaderMaterial({
    uniforms: u,
    vertexColors: true,
    vertexShader: `attribute vec2 ex;varying vec3 vN,vP,vO,vC;varying vec2 vE;
    void main(){vO=position;vC=color;vE=ex;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `${NOISE}
    uniform vec3 key,fill,rim,fire;uniform float heat,hit,fade,t;
    varying vec3 vN,vP,vO,vC;varying vec2 vE;
    void main(){
      vec3 V=normalize(cameraPosition-vP);
      float b=n3(vO*vec3(9.,26.,9.))*.6+n3(vO*vec3(31.,14.,31.))*.4-.5;
      vec3 N=normalize(vN+(vec3(n3(vO*11.),n3(vO*11.+7.),n3(vO*11.+13.))-.5)*.34);
      vec3 L=normalize(vec3(-.62,.72,.62));
      float d=dot(N,L)*.5+.5; d=d*mix(.55,1.,vE.y)+b*.13;
      float s=smoothstep(.36,.43,d)*.34+smoothstep(.56,.62,d)*.36+smoothstep(.78,.84,d)*.3;
      vec3 a=vC*(1.+b*.28);
      vec3 sh=a*fill*mix(.55,1.,vE.y);
      vec3 c=mix(sh,a*key,s);
      float sp=pow(max(dot(reflect(-L,N),V),0.),22.);
      c+=key*smoothstep(.35,.6,sp+b*.2)*.12*vE.y;
      float r=pow(1.-max(dot(N,V),0.),2.4)*smoothstep(-.1,.6,N.x*.9+N.y*.35);
      c+=rim*smoothstep(.22,.42,r+b*.12)*vE.y;
      float up=max(-N.y*.8+abs(N.x)*.35,0.)*smoothstep(1.9,-1.4,vP.y);
      c+=fire*smoothstep(.12,.3,up+b*.2)*heat*(.42+.08*sin(t*13.+vP.x*3.))*vE.y;
      c=mix(c,vC*1.9,vE.x);
      c=mix(c,vec3(1.,.93,.82),hit*.7);
      c=mix(c,vec3(.02,.025,.03),fade);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
  })
}
/** 뒤집은 껍질로 그리는 먹선 */
export const inkMaterial = (u) =>
  new THREE.ShaderMaterial({
    uniforms: u,
    side: THREE.BackSide,
    vertexShader: `uniform float ink;void main(){vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);
    vec3 n=normalize(mat3(projectionMatrix)*normalMatrix*normal);p.xy+=n.xy*ink*p.w;gl_Position=p;}`,
    fragmentShader: `void main(){gl_FragColor=vec4(.028,.02,.022,1.);}`,
  })
