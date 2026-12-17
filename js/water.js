/* Water surface along the top edge of the teal panels and the footer (.uw-surf), drawn live with WebGL.
   Light lines are the creases of a slowly changing 3D noise, so they bend, merge and break up instead of sliding as one picture.
   Draws only while on screen; one still frame under reduced motion; without WebGL the panels simply have no surface. */

const SPEED = 0.6;     // pace of the water: higher = livelier
const STRENGTH = 0.42; // opacity of the brightest lines
const FADE = 2.4;      // how fast the lines fade with depth: higher = sooner
const FRAME_MS = 31;   // shortest gap between drawings: about 30 a second, every 2nd frame at 60Hz

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FRAG = `
precision highp float;
#define FADE ${FADE.toFixed(2)}
uniform vec2 size;    // canvas size in layout units (--u)
uniform float ratio;  // canvas pixels per layout unit
uniform float time;
uniform float strength;

vec3 mod289(vec3 x){return x-floor(x/289.)*289.;}
vec4 mod289(vec4 x){return x-floor(x/289.)*289.;}
vec4 permute(vec4 x){return mod289((x*34.+1.)*x);}
/* Simplex noise, -1..1 (Ashima Arts / Stefan Gustavson, MIT licence) */
float noise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.);
  vec3 i=floor(v+dot(v,C.yyy)),x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz),l=1.-g,i1=min(g.xyz,l.zxy),i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx,x2=x0-i2+C.yyy,x3=x0-.5;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  vec3 ns=vec3(2./7.,-13./14.,1./7.);
  vec4 j=p-49.*floor(p*ns.z*ns.z),x_=floor(j*ns.z),y_=floor(j-7.*x_);
  vec4 x=x_*ns.x+ns.y,y=y_*ns.x+ns.y,h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy),b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.+1.,s1=floor(b1)*2.+1.,sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy,a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x),p1=vec3(a0.zw,h.y),p2=vec3(a1.xy,h.z),p3=vec3(a1.zw,h.w);
  vec4 n=1.79284291400159-.85373472095314*vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3));
  p0*=n.x;p1*=n.y;p2*=n.z;p3*=n.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m*=m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
float lines(vec2 q,float t,float sharp){return pow(1.-min(abs(noise(vec3(q,t))),1.),sharp);}

void main(){
  vec2 s=vec2(gl_FragCoord.x/ratio-size.x*.5,size.y-gl_FragCoord.y/ratio);
  float w=1./(1.-min(s.y,220.)/270.);         // the surface recedes downwards
  vec2 q=vec2(s.x,s.y*2.7)*w/135.;
  /* passing swell bends everything that is drawn on it */
  vec2 swell=vec2(noise(vec3(q*.6,time*.13)),noise(vec3(q*.6+17.,time*.15)));
  q+=swell*.16+vec2(time*.03,-time*.02);
  /* two sets of lines of similar size cross into a net; a finer one ripples inside it */
  float a1=lines(q,time*.17,11.);
  float a2=lines(q*1.23+41.,time*.2,11.);
  float fine=lines(q*2.1+swell*.2+31.,time*.28,8.);
  /* light gathers in some places and thins out in others */
  float glint=smoothstep(-.6,.7,noise(vec3(q*.7+7.,time*.22)));
  float net=a1*.6+a2*.5+a1*a2*1.2;
  float light=net*(.3+.7*glint)+fine*(.1+.25*glint)+glint*.05;
  float fade=pow(1.-smoothstep(0.,1.,s.y/size.y),FADE);
  float a=min(light,1.1)*fade*strength;
  gl_FragColor=vec4(vec3(.9,1.,.97)*a,a);
}`;

function createSurface(host) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  });
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const at = (name) => gl.getUniformLocation(program, name);
  const uSize = at('size'), uRatio = at('ratio'), uTime = at('time');
  gl.uniform1f(at('strength'), STRENGTH);
  host.append(canvas);

  return {
    host,
    visible: false,
    resize() {
      const w = host.clientWidth, h = host.clientHeight;
      const unit = window.innerWidth <= 860 ? 1 : Math.max(0.75, window.innerWidth / 1375); // same as --u
      const density = Math.min(window.devicePixelRatio || 1, 1); // soft lines don't need high-density pixels
      canvas.width = Math.max(1, Math.round(w * density));
      canvas.height = Math.max(1, Math.round(h * density));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uSize, w / unit, h / unit);
      gl.uniform1f(uRatio, density * unit);
    },
    draw(seconds) {
      gl.uniform1f(uTime, seconds);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

export function initWater() {
  const surfaces = [];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0, last = 0, seconds = 40;

  const drawAll = () => surfaces.forEach((s, i) => { if (s.visible) s.draw(seconds + i * 50); });
  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    if (now - last < FRAME_MS) return;
    seconds += Math.min(0.1, Math.max(0, (now - last) / 1000)) * SPEED;
    last = now;
    drawAll();
  };
  const update = () => {
    const run = !reduced.matches && surfaces.some((s) => s.visible);
    if (run && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    if (!run) { cancelAnimationFrame(raf); raf = 0; drawAll(); }
  };
  const find = (el) => surfaces.find((s) => s.host === el);
  const sizes = new ResizeObserver((entries) => { entries.forEach((e) => find(e.target).resize()); drawAll(); });
  const views = new IntersectionObserver((entries) => {
    entries.forEach((e) => { find(e.target).visible = e.isIntersecting; });
    update();
  }, { rootMargin: '80px' });
  reduced.addEventListener('change', update);

  /* Compiling the shaders takes a moment, so wait until the page has loaded, then set up one surface per idle moment */
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 50));
  const hosts = Array.from(document.querySelectorAll('.uw-surf'));
  const setUpNext = () => {
    const host = hosts.shift();
    if (!host) return;
    const s = createSurface(host);
    if (s) { surfaces.push(s); s.resize(); sizes.observe(host); views.observe(host); }
    idle(setUpNext);
  };
  if (document.readyState === 'complete') idle(setUpNext);
  else window.addEventListener('load', () => idle(setUpNext), { once: true });
}
