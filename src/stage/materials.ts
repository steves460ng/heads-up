/** 붓으로 칠한 듯한 재질과 먹선, 불꽃의 셰이더 */
import * as THREE from 'three'

type Uniforms = Record<string, THREE.IUniform>

const NOISE = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`

/** 붓으로 칠한 듯한 재질. 빛을 네 단으로 끊고 경계를 붓 자국처럼 흔든다 */
export function paintMaterial(u: Uniforms) {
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
export const inkMaterial = (u: Uniforms) =>
  new THREE.ShaderMaterial({
    uniforms: u,
    side: THREE.BackSide,
    vertexShader: `uniform float ink;void main(){vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);
    vec3 n=normalize(mat3(projectionMatrix)*normalMatrix*normal);p.xy+=n.xy*ink*p.w;gl_Position=p;}`,
    fragmentShader: `void main(){gl_FragColor=vec4(.028,.02,.022,1.);}`,
  })

const FLAME = `
uniform float t,amt,seed;uniform vec3 a,b;varying vec2 u;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 p=u;float y=p.y/max(amt,.001);
  float w=n(vec2(p.x*3.2+seed,p.y*2.4-t*1.7))*.6+n(vec2(p.x*8.+seed,p.y*5.-t*3.1))*.4;
  float x=(p.x-.5)*2.;x+=(w-.5)*(.25+1.1*p.y);
  float tongue=.8+.2*sin(p.x*13.+seed+w*3.);
  float f=(1.12-x*x*1.35)*tongue-y*.95+(w-.5)*.9;
  f*=smoothstep(0.,.22,p.y)*smoothstep(1.,.8,p.y);
  float o=smoothstep(.04,.13,f),m=smoothstep(.27,.34,f),c=smoothstep(.52,.6,f);
  vec3 col=mix(a*.62,a,m);col=mix(col,b,c);
  gl_FragColor=vec4(col,o*(.5+.5*m)*smoothstep(0.,.05,amt));
  #include <colorspace_fragment>
}`

export const flameMaterial = (u: Uniforms) =>
  new THREE.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: false,
    fragmentShader: FLAME,
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  })
