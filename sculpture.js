// A lit, draggable 3D knot rendered locally with WebGL.
(() => {
  const canvas = document.querySelector('#sculpture-canvas');
  const host = canvas.closest('.sculpture');
  const reset = document.querySelector('#reset-sculpture');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let gl;
  try { gl = canvas.getContext('webgl', { alpha: true, antialias: true }); } catch {}
  if (!gl) {
    document.querySelector('#reset-sculpture').hidden = true;
    return;
  }
  const vertex = `
    attribute vec3 position;
    attribute vec3 normal;
    uniform vec2 rotation;
    uniform float aspect;
    varying vec3 n;
    varying vec3 p;
    mat3 rotateX(float a) {
      float c=cos(a), s=sin(a);
      return mat3(1.,0.,0., 0.,c,s, 0.,-s,c);
    }
    mat3 rotateY(float a) {
      float c=cos(a), s=sin(a);
      return mat3(c,0.,-s, 0.,1.,0., s,0.,c);
    }
    void main() {
      mat3 r=rotateX(rotation.x)*rotateY(rotation.y);
      p=r*position;
      n=r*normal;
      float distance=4.8-p.z;
      gl_Position=vec4(p.x*3.5/aspect, p.y*3.5, distance-0.2, distance);
    }`;
  const fragment = `
    precision mediump float;
    varying vec3 n;
    varying vec3 p;
    uniform vec3 tint;
    void main() {
      vec3 N=normalize(n);
      vec3 V=normalize(vec3(0.,0.,4.8)-p);
      vec3 R=reflect(-V,N);
      float band=pow(max(0.,1.-abs(R.y*2.2-0.35)),3.);
      float strip=pow(max(0.,1.-abs(R.y*3.8+1.2)),5.);
      float rim=pow(1.-max(dot(N,V),0.),2.);
      float key=pow(max(dot(N,normalize(vec3(-.6,.9,1.))),0.),28.);
      vec3 base=tint*(.48+.45*(N.y*.5+.5));
      vec3 color=base + band*vec3(.42,.45,.54) + strip*vec3(.22,.18,.28)
        + rim*tint*.42 + key*vec3(.62,.62,.64);
      gl_FragColor=vec4(min(color,vec3(1.)),1.);
    }`;
  function shader(type, source) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  let program;
  try {
    program = gl.createProgram();
    gl.attachShader(program, shader(gl.VERTEX_SHADER, vertex));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Link failed');
  } catch {
    document.querySelector('#reset-sculpture').hidden = true;
    return;
  }
  // Sample the curved outline of each interlocking Python shape.
  const outline = [];
  let cursor = [0, .98];
  outline.push(cursor);
  function line(x,y) { cursor=[x,y]; outline.push(cursor); }
  function curve(x1,y1,x2,y2,x,y) {
    const [a,b]=cursor;
    for (let i=1;i<=12;i++) {
      const t=i/12, u=1-t;
      outline.push([u*u*u*a+3*u*u*t*x1+3*u*t*t*x2+t*t*t*x,
                    u*u*u*b+3*u*u*t*y1+3*u*t*t*y2+t*t*t*y]);
    }
    cursor=[x,y];
  }
  curve(.43,.98,.58,.88,.58,.64);
  line(.58,.48); line(-.03,.48);
  curve(-.27,.48,-.42,.34,-.42,.13);
  line(-.42,-.25); line(-.64,-.25);
  curve(-.84,-.25,-.94,-.09,-.94,.16);
  curve(-.94,.42,-.84,.57,-.63,.57);
  line(.06,.57); line(.06,.62); line(-.49,.62); line(-.49,.73);
  curve(-.49,.92,-.31,.98,0,.98);
  outline.pop();
  const area = pts => pts.reduce((sum,p,i) => {
    const q=pts[(i+1)%pts.length]; return sum+p[0]*q[1]-q[0]*p[1];
  },0);
  if (area(outline)<0) outline.reverse();
  function triangulate(pts) {
    const remaining=pts.map((_,i)=>i), triangles=[];
    const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    const inside=(p,a,b,c)=>cross(a,b,p)>=-1e-8 && cross(b,c,p)>=-1e-8 && cross(c,a,p)>=-1e-8;
    let guard=0;
    while (remaining.length>3 && guard++<pts.length*pts.length) {
      let clipped=false;
      for (let i=0;i<remaining.length;i++) {
        const a=remaining[(i+remaining.length-1)%remaining.length], b=remaining[i], c=remaining[(i+1)%remaining.length];
        if (cross(pts[a],pts[b],pts[c])<=1e-8) continue;
        if (remaining.some(j=>j!==a && j!==b && j!==c && inside(pts[j],pts[a],pts[b],pts[c]))) continue;
        triangles.push(a,b,c); remaining.splice(i,1); clipped=true; break;
      }
      if (!clipped) break;
    }
    if (remaining.length===3) triangles.push(...remaining);
    return triangles;
  }
  const vertices=[], indices=[], parts=[];
  function addPart(points, tint, depth=.16) {
    const start=indices.length, base=vertices.length/6, count=points.length;
    for (const z of [depth,-depth]) {
      points.forEach(([x,y])=>vertices.push(x*.78,y*.78,z,0,0,Math.sign(z)));
    }
    const face=triangulate(points);
    for (let i=0;i<face.length;i+=3) {
      const [a,b,c]=face.slice(i,i+3);
      indices.push(base+a,base+b,base+c,base+count+c,base+count+b,base+count+a);
    }
    for (let i=0;i<count;i++) {
      const a=points[i], b=points[(i+1)%count];
      const dx=b[0]-a[0], dy=b[1]-a[1], len=Math.hypot(dx,dy) || 1;
      const n=[dy/len,-dx/len,0], k=vertices.length/6;
      for (const [p,z] of [[a,depth],[b,depth],[b,-depth],[a,-depth]])
        vertices.push(p[0]*.78,p[1]*.78,z,...n);
      indices.push(k,k+1,k+2,k,k+2,k+3);
    }
    parts.push({start,count:indices.length-start,tint});
  }
  addPart(outline,[.12,.48,.82]);
  addPart(outline.map(([x,y])=>[-x,-y]),[1,.72,.16]);
  function eye(x,y) {
    const circle=Array.from({length:28},(_,i)=>[x+.052*Math.cos(i*Math.PI/14),y+.052*Math.sin(i*Math.PI/14)]);
    addPart(circle,[.035,.055,.10],.166);
  }
  eye(-.24,.79); eye(.24,-.79);
  gl.useProgram(program);
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  for (const [name,offset] of [['position',0],['normal',12]]) {
    const loc=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc,3,gl.FLOAT,false,24,offset);
  }
  const indexBuffer=gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
  const rotation=gl.getUniformLocation(program,'rotation'), aspect=gl.getUniformLocation(program,'aspect');
  const tint=gl.getUniformLocation(program,'tint');
  gl.enable(gl.DEPTH_TEST);
  let rx=.45, ry=-.45, dragging=false, px=0, py=0, frame=0, visible=true, last=0;
  function draw() {
    const rect=canvas.getBoundingClientRect(), dpr=Math.min(devicePixelRatio || 1,2);
    const w=Math.max(1,Math.round(rect.width*dpr)), h=Math.max(1,Math.round(rect.height*dpr));
    if (canvas.width!==w || canvas.height!==h) { canvas.width=w; canvas.height=h; }
    gl.viewport(0,0,w,h);
    gl.clearColor(0,0,0,0);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(rotation,rx,ry);
    gl.uniform1f(aspect,w/h);
    if (host.dataset.model !== 'web') parts.forEach(part => {
      gl.uniform3fv(tint,part.tint);
      gl.drawElements(gl.TRIANGLES,part.count,gl.UNSIGNED_SHORT,part.start*2);
    });
  }
  function loop(time) {
    frame=0;
    if (!visible || document.hidden || reduced.matches || host.dataset.model === 'web') { last=0; draw(); return; }
    if (last && !dragging) ry+=Math.min(time-last,40)*.00012;
    last=time;
    draw();
    frame=requestAnimationFrame(loop);
  }
  function resume() {
    if (frame) cancelAnimationFrame(frame);
    frame=0; last=0;
    draw();
    if (visible && !document.hidden && !reduced.matches && host.dataset.model !== 'web') frame=requestAnimationFrame(loop);
  }
  host.classList.add('webgl-ready');
  canvas.addEventListener('pointerdown',e => {
    if (host.dataset.model === 'web') return;
    dragging=true; px=e.clientX; py=e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e => {
    if (!dragging || host.dataset.model === 'web') return;
    ry+=(e.clientX-px)*.012; rx+=(e.clientY-py)*.012;
    px=e.clientX; py=e.clientY; draw();
  });
  const stop=() => { dragging=false; };
  canvas.addEventListener('pointerup',stop);
  canvas.addEventListener('pointercancel',stop);
  canvas.addEventListener('lostpointercapture',stop);
  canvas.addEventListener('keydown',e => {
    if (host.dataset.model === 'web') return;
    const moves={ArrowLeft:[0,-.15],ArrowRight:[0,.15],ArrowUp:[-.15,0],ArrowDown:[.15,0]};
    if (!moves[e.key]) return;
    e.preventDefault(); rx+=moves[e.key][0]; ry+=moves[e.key][1]; draw();
  });
  reset.addEventListener('click',() => { rx=.45; ry=-.45; draw(); });
  host.addEventListener('modelchange',() => {
    canvas.setAttribute('aria-label','Drag or use arrow keys to rotate the '+(host.dataset.model==='web'?'web development':'Python')+' model');
    rx=.25; ry=-.35;
    host.style.setProperty('--scene-rx','0deg'); host.style.setProperty('--scene-ry','0deg');
    dragging=false;
    resume();
  });
  if ('ResizeObserver' in window) new ResizeObserver(draw).observe(host);
  else window.addEventListener('resize',draw);
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => {
    visible=entries[0].isIntersecting; resume();
  }).observe(host);
  reduced.addEventListener('change',resume);
  document.addEventListener('visibilitychange',resume);
  canvas.addEventListener('webglcontextlost',e => {
    e.preventDefault();
    if (frame) cancelAnimationFrame(frame);
    host.classList.remove('webgl-ready');
    document.querySelector('#reset-sculpture').hidden=true;
  });
  resume();
})();
