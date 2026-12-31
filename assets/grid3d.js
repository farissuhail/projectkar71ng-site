// Wireframe 3D scenes: <canvas class="g3" data-g3="floor|circuit|globe|wheel|dome">. Plain WebGL lines, one small buffer per scene.
;(()=>{
 const still=matchMedia('(prefers-reduced-motion: reduce)'),TAU=Math.PI*2
 const V=`attribute vec3 p;attribute vec2 q;uniform vec4 cam;uniform vec4 fit;uniform vec2 run;varying float L;varying float T;varying float F;
 void main(){vec3 v=p;
  if(run.x>0.){v.z=mod(p.z+run.y,run.x)-1.;float s=max(0.,abs(v.x)-2.6);float wz=p.z;v.y+=s*.34*(.55+.45*sin(p.x*1.7+floor(wz)*2.4));v.z=-v.z;}
  float c=cos(cam.x),s=sin(cam.x);v=vec3(v.x*c+v.z*s,v.y,v.z*c-v.x*s);
  c=cos(cam.y);s=sin(cam.y);v=vec3(v.x,v.y*c-v.z*s,v.y*s+v.z*c);v.y-=cam.w;v.z-=cam.z;
  gl_Position=vec4((v.x*fit.x+fit.z*-v.z),(v.y*fit.y+fit.w*-v.z),(-v.z-.2)*.5,-v.z);
  L=q.x;T=q.y;F=run.x>0.?smoothstep(run.x,run.x*.12,-v.z):clamp(1.25-(-v.z-cam.z)*.32,.16,1.);}`
 const P=`precision mediump float;varying float L;varying float T;varying float F;uniform vec2 pulse;
 void main(){float d=T<0.?1.:abs(fract(T-pulse.x+.5)-.5);float g=T<0.?0.:smoothstep(pulse.y,0.,d);
  vec3 c=mix(vec3(.10,.34,1.),vec3(.16,.84,1.),L);c=mix(c,vec3(.93,.99,1.),g);float a=(L*.85+g)*F;gl_FragColor=vec4(c*min(a,1.),min(a,1.));}`

 // Each builder returns [x,y,z,brightness,position along the running light or -1] per line end.
 const seg=(o,a,b,l,ta=-1,tb=ta)=>o.push(...a,l,ta,...b,l,tb)
 const build={
  floor(){const o=[],n=26
   for(let i=-14;i<=14;i++)for(let z=0;z<n;z++)seg(o,[i,0,z],[i,0,z+.999],i===0?.9:.5)
   for(let z=0;z<n;z++)for(let i=-14;i<14;i++)seg(o,[i,0,z],[i+1,0,z],.42)
   return o},
  circuit(){const o=[]
   const k=[[-2.5,.9],[-1.2,1.25],[.3,1.2],[1.7,1.3],[2.5,.75],[2.1,.1],[1.1,.15],[.75,-.35],[1.5,-.75],[2.2,-1.2],[1.3,-1.55],[-.1,-1.3],[-.55,-.6],[-.2,.25],[-.95,.55],[-1.55,-.05],[-1.25,-.9],[-2,-1.4],[-2.8,-.75],[-2.95,.2]]
   const N=260,m=k.length,at=u=>{const f=u*m,i=Math.floor(f),t=f-i,g=j=>k[(i+j+m)%m],c=a=>.5*(2*g(0)[a]+(g(1)[a]-g(-1)[a])*t+(2*g(-1)[a]-5*g(0)[a]+4*g(1)[a]-g(2)[a])*t*t+(3*g(0)[a]-g(-1)[a]-3*g(1)[a]+g(2)[a])*t*t*t);return[c(0),c(1)]}
   const up=u=>.34+.2*Math.sin(u*TAU*2+.6)+.12*Math.sin(u*TAU*3),pt=[]
   for(let i=0;i<N;i++){const u=i/N,a=at(u),b=at((u+.002)%1),dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz)||1,w=.15,y=up(u);pt.push([[a[0]-dz/d*w,y,a[1]+dx/d*w],[a[0]+dz/d*w,y,a[1]-dx/d*w],u])}
   for(let i=0;i<N;i++){const a=pt[i],b=pt[(i+1)%N],t=a[2],e=t+1/N
    seg(o,a[0],b[0],1,t,e);seg(o,a[1],b[1],1,t,e);if(i%4===0)seg(o,a[0],a[1],.4,t)
    if(i%4===0){seg(o,a[0],[a[0][0],0,a[0][2]],.2);seg(o,a[1],[a[1][0],0,a[1][2]],.2)}
    seg(o,[a[0][0],0,a[0][2]],[b[0][0],0,b[0][2]],.3);seg(o,[a[1][0],0,a[1][2]],[b[1][0],0,b[1][2]],.3)}
   for(let i=-9;i<=9;i++)seg(o,[i*.4,0,-2.2],[i*.4,0,2.2],.14);for(let i=-5.5;i<=5.5;i++)seg(o,[-3.6,0,i*.4],[3.6,0,i*.4],.14)
   return o},
  globe(){const o=[],R=1.5,s=(a,b,r=R)=>[r*Math.cos(b)*Math.sin(a),r*Math.sin(b),r*Math.cos(b)*Math.cos(a)],r=Math.PI/180
   for(let a=0;a<360;a+=15)for(let b=-90;b<90;b+=6)seg(o,s(a*r,b*r),s(a*r,(b+6)*r),.34)
   for(let b=-75;b<=75;b+=15)for(let a=0;a<360;a+=6)seg(o,s(a*r,b*r),s((a+6)*r,b*r),b===0?.7:.34)
   const kl=[101.7,3.1] // Kuala Lumpur
   for(const [x,y] of [[139.7,35.7],[151.2,-33.9],[55.3,25.2],[-.1,51.5],[28,-26.2],[126.9,37.6],[77.2,28.6]]){let p=null
    const A=s(kl[0]*r,kl[1]*r,1),B=s(x*r,y*r,1),w=Math.acos(A[0]*B[0]+A[1]*B[1]+A[2]*B[2])
    for(let i=0;i<=28;i++){const t=i/28,h=R*(1+.3*w/2*Math.sin(t*Math.PI)),c=[0,1,2].map(j=>h*(Math.sin((1-t)*w)*A[j]+Math.sin(t*w)*B[j])/Math.sin(w));if(p)seg(o,p,c,.85,(i-1)/28*.9,t*.9);p=c}}
   for(let q=1;q<4;q++)for(let i=0;i<24;i++){const e=i=>s((kl[0]+q*2.6*Math.cos(i/24*TAU))*r,(kl[1]+q*2.6*Math.sin(i/24*TAU))*r,R*1.01);seg(o,e(i),e(i+1),1)}
   return o},
  wheel(){const o=[],S=48,ring=(r,z,l,t)=>{for(let i=0;i<S;i++){const a=i/S*TAU,b=(i+1)/S*TAU;seg(o,[r*Math.cos(a),r*Math.sin(a),z],[r*Math.cos(b),r*Math.sin(b),z],l,t?i/S:-1,t?(i+1)/S:-1)}}
   const prof=[[.78,.5],[.95,.62],[1.25,.66],[1.42,.55],[1.5,.36],[1.52,.12],[1.52,-.12],[1.5,-.36],[1.42,-.55],[1.25,-.66],[.95,-.62],[.78,-.5]]
   prof.forEach(([r,z],n)=>ring(r,z,n===5||n===6?.95:.4,n===5||n===6))
   for(let i=0;i<S;i++)for(let n=0;n<prof.length-1;n++){const a=i/S*TAU,f=([r,z])=>[r*Math.cos(a),r*Math.sin(a),z];if(i%2===0||n>3&&n<7)seg(o,f(prof[n]),f(prof[n+1]),.3)}
   for(const z of [.44,-.44])ring(.7,z,.7);ring(.24,.3,.9);ring(.24,-.1,.5);ring(.13,.3,.9)
   for(let i=0;i<5;i++){const a=i/5*TAU,c=(r,d,z)=>[r*Math.cos(a+d),r*Math.sin(a+d),z];for(const d of [-1,1]){seg(o,c(.24,d*.34,.3),c(.7,d*.13,.36),.95);seg(o,c(.24,d*.34,-.1),c(.7,d*.13,.1),.45);seg(o,c(.7,d*.13,.36),c(.7,d*.13,.1),.5)}}
   return o},
  dome(){const o=[],r=TAU/72
   for(const [R,l,t] of [[1,.7,0],[1.25,.35,0],[1.6,.85,1],[2.05,.3,0],[2.6,.25,0]])for(let i=0;i<72;i++)seg(o,[R*Math.cos(i*r),0,R*Math.sin(i*r)],[R*Math.cos((i+1)*r),0,R*Math.sin((i+1)*r)],l,t?i/72:-1,t?(i+1)/72:-1)
   for(let i=0;i<72;i++){const a=i*r,b=i%6?1.68:2.6;seg(o,[1.6*Math.cos(a),0,1.6*Math.sin(a)],[b*Math.cos(a),0,b*Math.sin(a)],i%6?.5:.28)}
   for(let i=0;i<12;i++)for(let j=0;j<9;j++){const a=i/12*TAU,e=j=>{const b=j/9*Math.PI/2;return[1.6*Math.cos(b)*Math.cos(a),2.1*Math.sin(b),1.6*Math.cos(b)*Math.sin(a)]};seg(o,e(j),e(j+1),.2)}
   for(const j of [2,4,6]){const b=j/9*Math.PI/2;for(let i=0;i<48;i++){const e=i=>[1.6*Math.cos(b)*Math.cos(i/48*TAU),2.1*Math.sin(b),1.6*Math.cos(b)*Math.sin(i/48*TAU)];seg(o,e(i),e(i+1),.2)}}
   return o}
 }
 // yaw, yaw per second, yaw per screen scrolled, tilt, distance, height, light speed, light length, half-width that must fit
 const view={floor:[0,0,0,.1,.4,1.15,0,.1,0],circuit:[-.5,.07,.7,.62,7.2,.25,.085,.05,3.5],globe:[-1.775,0,.9,.22,5,0,.22,.16,1.95],wheel:[.75,.16,1.1,.2,5,0,.3,.1,1.75],dome:[0,.12,.7,.3,7,.75,.12,.1,2.75]}
 const all=[],now=new Set();let frame=0
 function make(el){
  const kind=el.dataset.g3,gl=el.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true,powerPreference:'low-power'})
  if(!gl)return null
  const pr=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,V],[gl.FRAGMENT_SHADER,P]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(pr,h)}
  gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){if(!gl.isContextLost())console.warn('grid3d',gl.getProgramInfoLog(pr));return null}
  gl.useProgram(pr)
  const d=new Float32Array(build[kind]());gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW)
  for(const [n,s,f] of [['p',3,0],['q',2,12]]){const a=gl.getAttribLocation(pr,n);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,s,gl.FLOAT,false,20,f)}
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.clearColor(0,0,0,0)
  const u={};for(const n of ['cam','fit','run','pulse'])u[n]=gl.getUniformLocation(pr,n)
  return{kind,gl,u,n:d.length/5}
 }
 function draw(s,time){
  const el=s.el;if(!s.g){s.g=make(el);if(!s.g){s.off=true;return}el.classList.add('on')}
  const {gl,u,kind,n}=s.g,v=view[kind],dpr=Math.min(devicePixelRatio||1,2),W=Math.round(el.clientWidth*dpr),H=Math.round(el.clientHeight*dpr)
  if(!W||!H)return
  if(el.width!==W||el.height!==H){el.width=W;el.height=H;gl.viewport(0,0,W,H)}
  const r=el.getBoundingClientRect(),t=still.matches?6:time/1000,scroll=still.matches?0:(r.top+r.height/2-innerHeight/2)/innerHeight
  gl.clear(gl.COLOR_BUFFER_BIT)
  let f=1.5
  if(v[8])f=Math.min(v[4]/v[8]*W/H*.98,v[4]/(v[8]*(kind==='circuit'?.62:kind==='dome'?.6:1))*.98)
  gl.uniform4f(u.cam,v[0]+t*v[1]-scroll*v[2],v[3],v[4],v[5])
  gl.uniform4f(u.fit,kind==='floor'?1.5*Math.max(H/W,.55):f*H/W,f,0,kind==='floor'?.62:0)
  gl.uniform2f(u.run,kind==='floor'?26:0,kind==='floor'?26-((t*.55+(still.matches?0:scrollY/420))%26):0)
  gl.uniform2f(u.pulse,(t*v[6])%1,v[7])
  gl.drawArrays(gl.LINES,0,n)
 }
 function tick(time){frame=0;for(const s of now)if(!s.off)draw(s,time);if(!still.matches)ask()}
 const ask=()=>{if(!frame&&now.size&&!document.hidden)frame=requestAnimationFrame(tick)}
 const seen=new IntersectionObserver(rows=>{for(const r of rows){const s=all.find(s=>s.el===r.target);if(r.isIntersecting)now.add(s);else now.delete(s)}ask()},{rootMargin:'60px 0px'})
 for(const el of document.querySelectorAll('canvas[data-g3]')){const s={el,g:null,off:false};all.push(s)
  el.addEventListener('webglcontextlost',e=>{e.preventDefault();el.classList.remove('on');s.off=true})
  el.addEventListener('webglcontextrestored',()=>{s.g=null;s.off=false;ask()})
  seen.observe(el)}
 addEventListener('resize',ask,{passive:true});document.addEventListener('visibilitychange',ask);still.addEventListener('change',ask)
})()
