// Upload the geometry once. A depth buffer keeps the shell, sticks and buttons
// correctly occluded in both solid and wireframe views.
function createGamepadRenderer(canvas,mesh) {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
  if (!gl) return null;
  const program=gl.createProgram();
  const compile=(type,src)=>{
    const shader=gl.createShader(type);
    gl.shaderSource(shader,src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  };
  compile(gl.VERTEX_SHADER,`
    attribute vec3 position, normal, color;
    uniform vec4 camera;
    uniform vec2 fit;
    varying vec3 shade;
    void main() {
      float x=position.x*camera.x-position.z*camera.y;
      float z=position.z*camera.x+position.x*camera.y;
      float depth=z*camera.z+position.y*camera.w;
      gl_Position=vec4(x*fit.x,(position.y*camera.z-z*camera.w)*fit.y+.08,-depth*.2,1.);
      vec3 eye=vec3(camera.y*camera.z,camera.w,camera.x*camera.z);
      vec3 n=normal;
      if(dot(n,eye)<0.) n=-n;
      vec3 light=normalize(vec3(-.65,1.,-.35));
      float diffuse=max(0.,dot(n,light));
      float spec=pow(max(0.,dot(n,normalize(light+eye))),22.);
      shade=color*(.52+.54*diffuse)+vec3(.21,.24,.22)*spec;
    }`);
  compile(gl.FRAGMENT_SHADER,`
    precision mediump float;
    varying vec3 shade;
    uniform float wire;
    void main() {gl_FragColor=vec4(mix(shade,vec3(.39,.88,.55),wire),1.);}
  `);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const packed=[],edges=[], smoothNormals=new Map();
  const normals=mesh.map(({points,material})=>{
    const [p,q,r]=points;
    const a=[q.x-p.x,q.y-p.y,q.z-p.z],b=[r.x-p.x,r.y-p.y,r.z-p.z];
    const normal=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    if (material.smooth) {
      for (const v of points) {
        const sum=smoothNormals.get(v)||[0,0,0];
        normal.forEach((n,i)=>sum[i]+=n);
        smoothNormals.set(v,sum);
      }
    }
    return normal;
  });
  mesh.forEach(({points,material},index)=>{
    const faceNormal=normals[index];
    const vertex=v=>{
      const n=smoothNormals.get(v)||faceNormal;
      const length=Math.hypot(...n)||1;
      return [v.x,v.y,v.z,...n.map(c=>c/length),...material.fill.map(c=>c/255)];
    };
    // All faces are convex, except the cross cap which is star-shaped about its centre.
    const center=points.reduce((c,v)=>({x:c.x+v.x/points.length,y:c.y+v.y/points.length,z:c.z+v.z/points.length}),{x:0,y:0,z:0});
    const mid=vertex(center);
    points.forEach((v,i)=>{
      const next=vertex(points[(i+1)%points.length]), start=vertex(v);
      packed.push(...mid,...start,...next);
      edges.push(...start,...next);
    });
  });
  const all=new Float32Array(packed.length+edges.length);
  all.set(packed);
  all.set(edges,packed.length);
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,all,gl.STATIC_DRAW);
  ['position','normal','color'].forEach((name,i)=>{
    const id=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(id);
    gl.vertexAttribPointer(id,3,gl.FLOAT,false,36,i*12);
  });
  const camera=gl.getUniformLocation(program,'camera'), fit=gl.getUniformLocation(program,'fit'), wire=gl.getUniformLocation(program,'wire');
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0,0,0,0);
  return (yaw,tilt,wireframe)=>{
    const w=canvas.width,h=canvas.height;
    const scale=Math.min(w*.195,h*.30);
    gl.viewport(0,0,w,h);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(camera,Math.cos(yaw),Math.sin(yaw),Math.cos(tilt),Math.sin(tilt));
    gl.uniform2f(fit,scale*2/w,scale*2/h);
    gl.uniform1f(wire,0);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1,1);
    gl.drawArrays(gl.TRIANGLES,0,packed.length/9);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    if (wireframe) {
      gl.uniform1f(wire,.76*wireframe);
      gl.drawArrays(gl.LINES,packed.length/9,edges.length/9);
    }
  };
}

(() => {
  let canvas = document.getElementById('controller');
  const tau = Math.PI * 2;
  const mesh = [];
  const shell = { fill: [181, 207, 181], wire: '#84d79a', alpha: .66, smooth:true };
  const trim = { fill: [51, 70, 61], wire: '#7caf89', alpha: .64 };
  const caps = { fill: [36, 53, 44], wire: '#abefb7', alpha: .89 };
  const groove = { fill: [17, 29, 23], wire: '#659b70', alpha: .65 };
  const point = (x,y,z) => ({x,y,z});
  function face(points, material) { mesh.push({points, material}); }
  function band(a, b, material) {
    a.forEach((p,i) => {
      const next = (i+1) % a.length;
      face([p,a[next],b[next],b[i]], material);
    });
  }
  function disc(x,z,profile,material,segments=32) {
    const rings = profile.map(([radius,y]) => Array.from({length: segments},(_,i) => {
      const angle = i / segments * tau;
      return point(x+radius*Math.cos(angle),y,z+radius*Math.sin(angle));
    }));
    rings.slice(1).forEach((ring,i) => band(rings[i],ring,material));
    face(rings.at(-1),material);
  }
  function raisedShape(path,y,h,material) {
    const low = path.map(([x,z]) => point(x,y,z));
    const high = path.map(([x,z]) => point(x,y+h,z));
    band(low,high,material);
    face(high,material);
  }
  // Each cross-section widens into a palm grip and narrows across the bridge.
  let previous;
  for (let i=0; i<=46; i++) {
    const x = 2.04 * Math.sin((i/46-.5)*Math.PI);
    const distance = Math.abs(x);
    const grip = Math.exp(-(((distance-1.49)/.56)**2));
    const end = Math.max(.016, Math.sqrt(1-(distance/2.04)**4));
    const front = (.63 + 1.06*grip)*end;
    const back = (-1.02+.12*grip)*end;
    const midZ = (front+back)/2;
    const radiusZ = (front-back)/2;
    const ring = Array.from({length:32},(_,j) => {
      const theta = j/32*tau;
      const c = Math.cos(theta), s = Math.sin(theta);
      const z = midZ + Math.sign(c)*Math.abs(c)**.77*radiusZ;
      const y = Math.sign(s)*Math.abs(s)**.44*(.39+.09*grip)*end - .10*grip*z;
      return point(x,y,z);
    });
    if (previous) band(previous,ring,shell);
    previous = ring;
  }
  // Two thumbsticks with recessed sockets and stepped, concave caps.
  for (const x of [-.65,.65]) {
    disc(x,.22,[[.335,.18],[.335,.35],[.30,.414],[.245,.43]],groove);
    disc(x,.22,[[.14,.40],[.14,.49],[.24,.52],[.245,.58],[.21,.615],[.165,.595]],caps);
  }
  const buttons = [[1.34,-.77],[1.58,-.51],[1.10,-.51],[1.34,-.25]];
  buttons.forEach(([x,z]) => {
    disc(x,z,[[.137,.18],[.137,.53],[.118,.56]],caps,20);
  });
  const plus = [[-.115,-.32],[.115,-.32],[.115,-.115],[.32,-.115],[.32,.115],[.115,.115],[.115,.32],[-.115,.32],[-.115,.115],[-.32,.115],[-.32,-.115],[-.115,-.115]];
  raisedShape(plus.map(([x,z])=>[x-1.32,z-.50]),.21,.35,caps);
  // Bevelled central control panel and shoulder buttons.
  const panel = [[-.64,-.82],[.64,-.82],[.70,-.73],[.57,-.33],[.49,-.28],[-.49,-.28],[-.57,-.33],[-.70,-.73]];
  raisedShape(panel,.27,.185,trim);
  for (const side of [-1,1]) {
    const path = [[.94,-.99],[1.53,-.91],[1.60,-.84],[1.54,-.77],[.92,-.87]];
    raisedShape(path.map(([x,z])=>[x*side,z]),.10,.24,trim);
    disc(side*.26,-.02,[[.052,.37],[.052,.417]],caps,16);
  }

  const led={fill:[126,250,161],wire:'#b5ffbc',alpha:.9};
  raisedShape([[-.47,-.33],[.47,-.33],[.45,-.30],[-.45,-.30]],.455,.012,led);
  // Mark each face button with a distinct engraved-style symbol.
  function markLine(x,z,from,to) {
    const dx=to[0]-from[0], dz=to[1]-from[1], len=Math.hypot(dx,dz);
    const ox=-dz/len*.012, oz=dx/len*.012;
    raisedShape([[x+from[0]+ox,z+from[1]+oz],[x+to[0]+ox,z+to[1]+oz],
      [x+to[0]-ox,z+to[1]-oz],[x+from[0]-ox,z+from[1]-oz]],.561,.006,led);
  }
  const glyphs=[
    [[0,-.062],[.06,.045],[-.06,.045],[0,-.062]],
    [[0,-.066],[.062,0],[0,.066],[-.062,0],[0,-.066]],
    [[-.049,-.049],[.049,-.049],[.049,.049],[-.049,.049],[-.049,-.049]],
    [[-.05,-.05],[.05,.05]]
  ];
  buttons.forEach(([x,z],i)=>glyphs[i].slice(1).forEach((p,j)=>markLine(x,z,glyphs[i][j],p)));
  markLine(buttons[3][0],buttons[3][1],[-.05,.05],[.05,-.05]);
  let renderGPU;
  try { renderGPU=createGamepadRenderer(canvas,mesh); } catch { renderGPU=null; }
  if (!renderGPU) {
    const fallback=canvas.cloneNode(false);
    canvas.replaceWith(fallback);
    canvas=fallback;
  }
  const ctx=renderGPU?null:canvas.getContext('2d');
  if (!ctx && !renderGPU) return;
  const initialYaw = -.34;
  let yaw = initialYaw, tilt = .95, frame = 0, drag;
  const wireSwitch=document.getElementById('wireframe');
  let cameraYaw=yaw, cameraTilt=tilt, wireAmount=Number(wireSwitch.checked), lastDraw=0;
  let visible=false, idleTimer, lastInteraction=0;
  function draw(now=performance.now()) {
    frame = 0;
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return;
    const dpr = Math.min(devicePixelRatio || 1,2);
    if (canvas.width !== Math.round(width*dpr) || canvas.height !== Math.round(height*dpr)) {
      canvas.width = Math.round(width*dpr);
      canvas.height = Math.round(height*dpr);
    }
    const idle = visible && !displayPreferences.reduced && !document.hidden && !drag && now-lastInteraction>1800;
    const targetYaw=yaw+(idle ? .12*Math.sin(now/3400):0);
    const targetTilt=tilt+(idle ? .025*Math.sin(now/2600):0);
    const blend=displayPreferences.reduced ? 1 : 1-Math.exp(-Math.min(now-lastDraw,45)/65);
    const approach=(value,target,amount)=>Math.abs(target-value)<.001 ? target : value+(target-value)*amount;
    cameraYaw=approach(cameraYaw,targetYaw,drag?1:blend);
    cameraTilt=approach(cameraTilt,targetTilt,drag?1:blend);
    wireAmount=approach(wireAmount,Number(wireSwitch.checked),blend);
    lastDraw=now;
    clearTimeout(idleTimer);
    if (visible && !document.hidden) {
      if (wireAmount!==Number(wireSwitch.checked) || (!idle && (cameraYaw!==targetYaw || cameraTilt!==targetTilt))) schedule();
      else if (!displayPreferences.reduced && !drag) idleTimer=setTimeout(schedule,renderGPU?45:110);
    }
    if (renderGPU) {
      renderGPU(cameraYaw,cameraTilt,wireAmount);
      return;
    }
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,width,height);
    const cos = Math.cos(cameraYaw), sin = Math.sin(cameraYaw), ct = Math.cos(cameraTilt), st = Math.sin(cameraTilt);
    const positions = new Map();
    let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
    for (const {points} of mesh) {
      for (const vertex of points) {
        if (positions.has(vertex)) continue;
        const x = vertex.x*cos-vertex.z*sin, z = vertex.z*cos+vertex.x*sin;
        const y = z*st-vertex.y*ct;
        positions.set(vertex,{x,y,depth:z*ct+vertex.y*st});
        left=Math.min(left,x); right=Math.max(right,x);
        top=Math.min(top,y); bottom=Math.max(bottom,y);
      }
    }
    const scale = Math.min(width*.78/(right-left),height*.83/(bottom-top),width*.22);
    const midX = (left+right)/2, midY = (top+bottom)/2;
    positions.forEach(p=>{
      p.x=width*.5+(p.x-midX)*scale;
      p.y=height*.51+(p.y-midY)*scale;
    });
    const project = p => positions.get(p);
    const faces = mesh.map(({points,material}) => {
      const pts = points.map(project);
      return {pts,material,depth: pts.reduce((sum,p)=>sum+p.depth,0)/pts.length};
    }).sort((a,b)=>a.depth-b.depth);
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(.48,width/1080);
    for (const {pts,material,depth} of faces) {
      ctx.beginPath();
      ctx.moveTo(pts[0].x,pts[0].y);
      for (let i=1;i<pts.length;i++) ctx.lineTo(pts[i].x,pts[i].y);
      ctx.closePath();
      const light = .83 + .14*depth;
      ctx.fillStyle = 'rgb('+material.fill.map(v=>Math.round(v*light)).join(',')+')';
      ctx.fill();
      if (wireAmount<1) {
        ctx.strokeStyle=ctx.fillStyle;
        ctx.globalAlpha=1-wireAmount;
        ctx.stroke();
      }
      if (wireAmount>0) {
        ctx.strokeStyle=material.wire;
        ctx.globalAlpha=material.alpha*wireAmount;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(draw); }
  canvas.addEventListener('pointerdown',e => {
    if (e.button !== 0) return;
    lastInteraction=performance.now();
    yaw=cameraYaw;
    tilt=cameraTilt;
    drag = {x:e.clientX,y:e.clientY,yaw,tilt};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e => {
    if (!drag) return;
    yaw = drag.yaw + (e.clientX-drag.x)*.009;
    tilt = Math.max(.38,Math.min(1.42,drag.tilt-(e.clientY-drag.y)*.006));
    schedule();
  });
  canvas.addEventListener('lostpointercapture',()=> { drag = null; lastInteraction=performance.now(); schedule(); });
  canvas.addEventListener('keydown',e => {
    if (!['ArrowLeft','ArrowRight','Home'].includes(e.key)) return;
    e.preventDefault();
    lastInteraction=performance.now();
    yaw = e.key === 'Home' ? initialYaw : yaw + (e.key === 'ArrowLeft' ? -.15 : .15);
    schedule();
  });
  document.getElementById('rotate').addEventListener('click',()=> { lastInteraction=performance.now(); yaw += Math.PI/6; schedule(); });
  wireSwitch.addEventListener('change',()=>{lastInteraction=performance.now();schedule();});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule();}).observe(canvas);
  document.addEventListener('displaychange',schedule);
  document.addEventListener('visibilitychange',schedule);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();clearTimeout(idleTimer);});
  canvas.addEventListener('webglcontextrestored',()=>{renderGPU=createGamepadRenderer(canvas,mesh);schedule();});
  new ResizeObserver(schedule).observe(canvas);
  schedule();
})();
