// Full-colour 3D figures with grid lines that follow the surface. <div data-stage="driver|kart"><canvas></canvas></div>
// Loads the model only when its stage is close to the screen, draws only while visible. Needs WebGL2, otherwise the poster stays.
;(()=>{
 const still=matchMedia('(prefers-reduced-motion: reduce)'),TAU=Math.PI*2,mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=t=>t*t*(3-2*t)
 const lin=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2))
 const VS=`#version 300 es
 in vec3 p;in vec3 n;in vec2 uv;in vec2 gc;in vec2 m;uniform mat4 vp,sm,mm;out vec3 P,N;out vec2 T,C;out vec4 S;out float O;flat out int R;
 void main(){P=(mm*vec4(p,1.)).xyz;N=mat3(mm)*n;T=uv;C=gc;O=m.x;R=int(m.y+.5);S=sm*vec4(P+N*.004,1.);gl_Position=vp*vec4(P,1.);}`
 const FS=`#version 300 es
 precision highp float;precision highp sampler2DShadow;precision highp int;
 in vec3 P,N;in vec2 T,C;in vec4 S;in float O;flat in int R;out vec4 o;
 uniform sampler2D paint,relief;uniform sampler2DShadow shade;uniform vec3 eye,key,rimA,rimB,suit[4];uniform vec4 pal[24];uniform float metal[24];
 uniform float time,sweep,grid,textured,glass,span,scan,hot,links,fire;
 float lit(){vec3 q=S.xyz*.5+.5;float s=0.;for(int i=0;i<9;i++)s+=texture(shade,vec3(q.xy+vec2(i%3-1,i/3-1)*.0011,q.z-.0016));return s/9.;}
 vec3 studio(vec3 r,float ro){float k=mix(60.,3.,ro),b=.5+.5*r.y;vec3 c=mix(vec3(.008,.016,.028),vec3(.05,.085,.12),b*b);
  float w=mix(.05,.5,ro);float a=dot(r,key);
  c+=vec3(1.,.98,.95)*1.9*smoothstep(.80-w,.86+w*.3,a)*smoothstep(-.1,.2,r.y);
  vec3 s=normalize(vec3(rimA.x,0.,rimA.z));c+=vec3(.10,.62,1.)*1.7*smoothstep(.90-w,.95+w*.05,dot(normalize(vec3(r.x,0.,r.z)+1e-4),s))*smoothstep(.95,.5,abs(r.y));
  s=normalize(vec3(rimB.x,0.,rimB.z));c+=vec3(1.,.10,.42)*2.5*smoothstep(.90-w,.97+w*.03,dot(normalize(vec3(r.x,0.,r.z)+1e-4),s))*smoothstep(.9,.4,abs(r.y));
  float tb=smoothstep(mix(.94,.35,ro),1.,abs(sin(r.y*17.)))*smoothstep(.12,.35,r.y)*(1.-ro);c+=mix(vec3(.12,.45,1.),vec3(.75,.95,1.),step(.62,r.y))*tb*.9;return c;}
 void main(){
  vec3 n=normalize(N),v=normalize(eye-P);if(!gl_FrontFacing&&glass>.5)n=-n;
  vec2 fw=fwidth(C);
  vec3 base;float ro,me=0.,vis=0.,coat=0.,h=0.;
  if(textured>.5&&R<6){
   vec3 k=texture(paint,T).rgb,q=texture(relief,T).rgb;base=mix(suit[0],suit[1],k.r);base=mix(base,suit[2],k.g);base=mix(base,suit[3],k.b);
   ro=mix(.78,.16,q.g);coat=q.g;vis=smoothstep(.6,.95,q.b);h=q.r*.0045;
   if(R<3||R==4){vec2 w=C*vec2(26.,30.);float f=1.-smoothstep(.12,.5,max(fwidth(w.x),fwidth(w.y)));h+=.00022*f*sin(w.x*6.283)*sin(w.y*6.283);}
  }else{base=pal[R].rgb;ro=pal[R].a;me=metal[R];if(R==12&&textured<.5)base*=mix(.12,1.,step(.5,fract((C.y+links)*.5)));coat=me>.5?0.:1.-ro;}
  if(vis>.0){base=mix(base,vec3(.003,.006,.012),vis);ro=mix(ro,.05,vis);}
  // stitching relief from the height map
  vec3 dx=dFdx(P),dy=dFdy(P),r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);vec2 dh=vec2(dFdx(h),dFdy(h));
  if(textured>.5&&R<6)n=normalize(abs(det)*n-sign(det)*(dh.x*r1+dh.y*r2)*(1.-vis));
  float nv=max(dot(n,v),.001),fr=pow(1.-nv,5.),sh=lit(),nl=dot(n,key);
  vec3 F0=mix(vec3(mix(.018,.045,coat)),base,me),F=F0+(max(vec3(1.-ro),F0)-F0)*fr;
  float wrap=clamp((nl+.18)/1.18,0.,1.);
  vec3 amb=mix(vec3(.030,.045,.065),vec3(.15,.19,.24),.5+.5*n.y)*O;
  vec3 dif=base*(1.-me)*(amb*1.5+vec3(1.,.97,.93)*2.15*wrap*mix(.0,1.,sh)*mix(.6,1.,O));
  dif+=base*(1.-me)*(vec3(.02,.34,1.)*2.1*max(dot(n,rimA),0.)+vec3(1.,.05,.34)*2.8*max(dot(n,rimB),0.))*O;
  vec3 r=reflect(-v,n);vec3 spec=studio(r,ro)*F*mix(1.,O,.7)*mix(.55,1.,sh);
  float a2=pow(ro,4.)+.0006;vec3 hv=normalize(key+v);float nh=max(dot(n,hv),0.);spec+=F*min(a2/(3.14*pow(nh*nh*(a2-1.)+1.,2.)),14.)*.28*max(nl,0.)*sh;
  if(vis>0.){spec+=vis*(studio(r,.05)*.10+mix(vec3(.0,.10,.24),vec3(.02,.36,.5),clamp(r.y*1.4+.5,0.,1.))*.55*(1.-nv*.55));}
  vec3 c=dif+spec+mix(vec3(.04,.42,1.),vec3(1.,.10,.45),smoothstep(-.1,.6,dot(n,rimB)))*pow(1.-nv,2.6)*.62*(1.-coat*.6)*O;
  // the grid: one line pair per cell, brighter where light runs along it
  vec2 d=abs(fract(C-.5)-.5)/max(fw,1e-5);float fade=1.-smoothstep(.25,.62,max(fw.x,fw.y));
  vec2 l=1.-smoothstep(.15,.95,d);float line=max(l.x,l.y)*fade;
  float id=floor(C.x+.5),run=fract(C.y*.055-time*.11+fract(sin(id*12.99)*43758.5)),spark=l.x*fade*pow(run,14.);
  float id2=floor(C.y+.5),run2=fract(C.x*.07+time*.07+fract(sin(id2*78.2)*4375.5));spark+=l.y*fade*pow(run2,18.)*.7;
  float edge=(P.y-sweep)/span,on=smoothstep(.012,-.012,edge),glow=exp(-abs(edge)*26.);
  vec3 lineC=mix(vec3(.06,.52,1.),vec3(.80,.95,1.),.22+.5*on);lineC=mix(lineC,vec3(1.,.30,.60),.75*smoothstep(.15,.85,dot(n,rimB)));
  vec3 ghost=vec3(.004,.016,.030)+vec3(.02,.20,.34)*pow(1.-nv,2.2)+spec*.10;
  c=mix(ghost,c,on);
  float amt=mix(.95,grid,on)*(1.-vis*.82);
  c=mix(c,lineC*mix(1.,.95,on),line*amt*(.35+.65*smoothstep(.02,.35,nv)));
  c+=vec3(.25,.85,1.)*spark*mix(1.6,.55+grid,on)+vec3(.06,.55,.9)*glow*(.35+line*1.5)*step(.001,1.-on+glow)*step(edge,.4)*(sweep<span*1.05?1.:0.);
  float sd=P.z-scan,beam=exp(-abs(sd)*70.),wake=smoothstep(-.02,.03,sd)*(1.-smoothstep(.16,.62,sd));
  if(glass>.5){float front=gl_FrontFacing?1.:.35,ln=line*front*(.10+grid),rim=pow(1.-nv,2.6);if(R==14){rim*=.42;spec*=.10;ln*=.5;}float a=clamp((R==14?.035:.10)*front+(.80*rim)*front+ln*.75+spark*.7*front,0.,1.)*(1.-.8*wake*step(hot,-.5))*clamp(glass*2.-1.,0.,1.);a=min(1.,a+beam*.55*front);
   vec3 g=base*(.55+.9*wrap)+mix(vec3(.01,.30,1.),vec3(1.,.07,.42),smoothstep(-.05,.65,dot(n,rimB)))*rim*2.0+vec3(.01,.12,.60)*(.25+.5*front)+spec*vec3(.45,.75,1.)*2.2*front+lineC*(ln*.9+spark)+vec3(.2,.85,1.)*beam*1.6+vec3(.1,.6,.9)*max(hot,0.)*rim;g=g*(2.51*g+.03)/(g*(2.43*g+.59)+.14);float hi=clamp(dot(spec,vec3(.5))*front,0.,.6);o=vec4(pow(g,vec3(.4545))*min(1.,a+hi),min(1.,a+hi)*.8);return;}
  c+=vec3(.12,.75,1.)*(beam*1.1+wake*line*.5)+vec3(.05,.42,.72)*max(hot,0.)*(.16+.9*pow(1.-nv,1.6));if(R==13&&textured<.5)c=mix(c*.25,vec3(2.6,1.05,.25),fire);
  c*=.92;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);o=vec4(pow(clamp(c,0.,1.),vec3(.4545)),1.);}`
 const FF=`#version 300 es
 precision highp float;precision highp sampler2DShadow;in vec3 P;in vec4 S;out vec4 o;uniform sampler2DShadow shade;uniform float time,rad,roll;uniform vec3 eye;
 void main(){vec3 q=S.xyz*.5+.5;float s=0.;for(int i=0;i<25;i++)s+=texture(shade,vec3(q.xy+vec2(i%5-2,i/5-2)*.0032,q.z-.001));s/=25.;
  float r=length(P.xz)/rad;vec2 g=(P.xz+vec2(0.,roll))/.25,w=fwidth(g),d=abs(fract(g-.5)-.5)/w;float l=(1.-smoothstep(.2,1.2,min(d.x,d.y)))*(1.-smoothstep(.2,.7,max(w.x,w.y)));
  float a=atan(P.z,P.x),rw=fwidth(r);float ring=1.-smoothstep(.6,1.8,abs(r-.60)/rw);float tick=(1.-smoothstep(.6,1.6,abs(fract(a*28.65)-.5)*3.))*step(.605,r)*step(r,.635);
  float fade=smoothstep(1.,.25,r),pulse=exp(-abs(r-fract(time*.09)*1.1)*24.);
  vec3 tint=mix(vec3(.06,.50,1.),vec3(1.,.14,.50),smoothstep(.55,1.,dot(normalize(P.xz),normalize(-eye.zx*vec2(1.,-1.)))*.5+.5));vec3 c=tint*(l*(.24+pulse*.8)+ring*.95+tick*.6)*fade+tint*vec3(.10,.16,.30)*fade*.6*s;
  float k=(1.-s)*.75*smoothstep(.95,.3,r);o=vec4(c*(1.-k*.7),clamp(max(c.b*.8,k),0.,1.));}`
 const VD=`#version 300 es
 in vec3 p;uniform mat4 sm,mm;void main(){gl_Position=sm*mm*vec4(p,1.);}`,FD=`#version 300 es
 precision mediump float;void main(){}`
 // small matrix helpers (column major)
 const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o}
 const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nrm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 const look=(e,t,up=[0,1,0])=>{const z=nrm(sub(e,t)),x=nrm(cross(up,z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])}
 const persp=(f,a,n,r,ox,oy)=>new Float32Array([f/a,0,0,0,0,f,0,0,ox,oy,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0]),ortho=(s,n,f)=>new Float32Array([1/s,0,0,0,0,1/s,0,0,0,0,2/(n-f),0,0,0,(f+n)/(n-f),1])

 // How the kart parts move. Everything follows one wheel angle, so chain, sprockets, crank and piston stay in step (slowed down).
 const ONE=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),shift=(x,y,z)=>{const m=ONE.slice();m[12]=x;m[13]=y;m[14]=z;return m}
 const spin=(o,ax,a)=>{const [x,y,z]=nrm(ax),c=Math.cos(a),s=Math.sin(a),k=1-c,m=new Float32Array([c+x*x*k,y*x*k+z*s,z*x*k-y*s,0,x*y*k-z*s,c+y*y*k,z*y*k+x*s,0,x*z*k+y*s,y*z*k-x*s,c+z*z*k,0,0,0,0,1]);for(let i=0;i<3;i++)m[12+i]=o[i]-(m[i]*o[0]+m[4+i]*o[1]+m[8+i]*o[2]);return m}
 const X=[1,0,0],CR=[.318,.205,-.387],CD=nrm([0,.0125,-.0068]),TH=.021,RD=.074,GEAR=.101/.055
 function kartPose(w,s){const c=w*GEAR,t=TH*Math.cos(c)+Math.sqrt(RD*RD-(TH*Math.sin(c))**2)-TH-RD,lift=shift(...CD.map(v=>v*t)),axle=spin([0,.141,-.555],X,w),yaw=i=>spin([i*.352,0,.52],[0,1,0],s),front=spin([0,.130,.515],X,w*.141/.130),cyc=c%(TAU*2)
  return{axle,disc:axle,sprocket:axle,clutch:spin([0,.165,-.31],X,c),stubL:yaw(1),stubR:yaw(-1),frontL:mul(yaw(1),front),frontR:mul(yaw(-1),front),column:spin([0,.535,.119],[0,.397,-.28],s*2.4),tie:shift(-.08*Math.sin(s),0,0),crank:spin(CR,X,c),piston:lift,rod:mul(lift,spin(CR.map((v,i)=>v+CD[i]*(TH+RD)),X,-Math.asin(TH*Math.sin(c)/RD))),fire:Math.exp(-Math.min(cyc,TAU*2-cyc+.6)*1.7),links:w*.101/.0125}}
 // Guided tour: name, what it does, where to point, parts to light up, camera side, how close
 const tour=[['Steering','Turns the front wheels',[0,.535,.119],['column','tie','stubL','stubR'],.55,1],['Engine','Piston turns the crank',[.318,.30,-.44],['crank','rod','piston'],2.02,.50],['Live axle','Turns both rear wheels together',[-.33,.166,-.555],['axle'],3.2,.92],['Disc brake','One disc slows the whole axle',[-.165,.235,-.53],['disc','caliper'],4.05,.66],['Chain drive','Carries power to the axle',[.185,.20,-.43],['chain','clutch','sprocket'],4.85,.60]],STEP=4.6

 async function unpack(d){
  const b=Uint8Array.from(atob(d.d),c=>c.charCodeAt(0)),raw=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
  let at=0;const take=n=>raw.subarray(at,at+=n),V=d.v,Q=d.q*4
  const i16=()=>{const l=take(V),h=take(V),o=new Int16Array(V);let p=0;for(let i=0;i<V;i++){const z=l[i]|h[i]<<8;p=(p+((z>>>1)^-(z&1)))<<16>>16;o[i]=p}return o},i8=()=>{const a=take(V),o=new Int8Array(V);let p=0;for(let i=0;i<V;i++)o[i]=p=(p+a[i])<<24>>24;return o}
  const x=i16(),y=i16(),z=i16(),u=i16(),w=i16(),nx=i8(),ny=i8(),nz=i8(),oc=i8(),rg=i8(),a=take(Q),e=take(Q),f=take(Q)
  const F=new Float32Array(V*12)
  for(let i=0;i<V;i++){const k=i*12,r=rg[i],U=(u[i]&65535)/32000-.25,W=(w[i]&65535)/32000-.25,c=d.a?.[r];F[k]=x[i]/16000;F[k+1]=y[i]/16000;F[k+2]=z[i]/16000;F[k+3]=nx[i]/127;F[k+4]=ny[i]/127;F[k+5]=nz[i]/127;F[k+6]=U;F[k+7]=W
   if(c){F[k+8]=(U*2048-c[0])/c[2]*c[4];F[k+9]=(W*2048-c[1])/c[3]*c[5]}else{F[k+8]=U*d.s;F[k+9]=W*d.s}F[k+10]=(oc[i]&255)/255;F[k+11]=r}
  const I=new Uint32Array(d.q*6);let p=0,n=0;const q=[0,0,0,0];for(let i=0;i<Q;i++){const z=a[i]|e[i]<<8|f[i]<<16;p+=z&1?-((z+1)>>1):z>>1;q[i&3]=p;if((i&3)===3){I[n++]=q[0];I[n++]=q[1];I[n++]=q[2];I[n++]=q[0];I[n++]=q[2];I[n++]=q[3]}}
  return{F,I}}
 const script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.append(s)})
 const image=src=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=src})
 const suits={navy:['#0b2c63','#060a12','#19c4f5','#dde7ef'],white:['#e9eef3','#0a1424','#12b4ec','#0b2c63'],black:['#0c0f15','#1d2530','#19c4f5','#dde7ef']}
 const cfg={driver:{centre:[0,.93,0],r:1.02,rx:.62,dist:4.4,yaw:.42,pitch:.075,span:1.86,floor:1.25,light:1.35},kart:{centre:[0,.27,0],r:.64,rx:1.12,dist:4.2,yaw:.74,pitch:.36,span:.75,floor:1.75,light:1.45}}

 class Stage{
  constructor(el){this.el=el;this.kind=el.dataset.stage;this.c=cfg[this.kind];this.cv=el.querySelector('canvas');this.yaw=this.c.yaw;this.goal=null;this.vel=0;this.pitch=this.c.pitch;this.sweep=still.matches?9:-.05;this.grid=+(el.dataset.grid||.34);this.gridNow=this.grid;this.glass=1;this.glassNow=1;this.tone=suits.navy.map(lin);this.now=this.tone.map(a=>[...a]);this.t=0;this.last=0;this.see=false;this.held=false;this.idle=this.kind==='kart'?9:0;this.run=!still.matches;this.wa=.6;this.hot={};this.near=1;this.mid=[...this.c.centre];this.tag=el.querySelector('.s3-tag');this.bind()}
  async load(){if(this.state)return;this.state='loading';try{
    const gl=this.gl=this.cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true});if(!gl)throw Error('WebGL2 unavailable')
    await script('assets/'+this.kind+'3d.js');const d=this.d=window.K71_3D[this.kind],tex=d.tex?await Promise.all(['assets/driver3d-livery.webp','assets/driver3d-relief.webp'].map(image)):[]
    this.m=await unpack(d);this.tex=tex;this.setup();this.state='ready';this.el.classList.add('ready');ask()
   }catch(e){this.state='off';this.el.classList.add('off');console.warn('3D stage',this.kind,e.message)}}
  prog(v,f){const gl=this.gl,p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
   for(const [i,n] of ['p','n','uv','gc','m'].entries())gl.bindAttribLocation(p,i,n);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a.replace('[0]','')]=gl.getUniformLocation(p,a)}return{p,u}}
  setup(){const gl=this.gl,{F,I}=this.m;this.main=this.prog(VS,FS);this.floor=this.prog(VS,FF);this.depth=this.prog(VD,FD)
   const vao=(f,i)=>{const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,f,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,i,gl.STATIC_DRAW);for(const [k,n,o] of [[0,3,0],[1,3,3],[2,2,6],[3,2,8],[4,2,10]]){gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,n,gl.FLOAT,false,48,o*4)}return a}
   this.va=vao(F,I);const R=this.c.floor,q=[];for(const [x,z] of [[-R,-R],[-R,R],[R,R],[R,-R]])q.push(x,0,z,0,1,0,0,0,0,0,1,0);this.vf=vao(new Float32Array(q),new Uint32Array([0,1,2,0,2,3]))
   this.tx=this.tex.map(im=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,4);return t})
   if(!this.tx.length){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));this.tx=[t,t]}
   this.sz=1536;const s=this.st=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,s);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,this.sz,this.sz);for(const [k,v] of [[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v)
   this.fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,s,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   this.solid=this.d.g.filter(g=>g[0][0]!=='~');this.clear=this.d.g.filter(g=>g[0][0]==='~');this.m=null}
  // View from the middle of the figure; ox/oy in the data attributes push it off centre behind copy
  draw(dt){const gl=this.gl,c=this.c,el=this.cv,dpr=Math.min(devicePixelRatio||1,innerWidth<800?2:1.75),W=Math.round(el.clientWidth*dpr),H=Math.round(el.clientHeight*dpr);if(!W||!H||gl.isContextLost())return
   if(el.width!==W||el.height!==H){el.width=W;el.height=H}
   const k=still.matches?1:1-Math.exp(-dt*6),kart=this.kind==='kart';if(this.run){this.t+=dt;this.wa+=dt*2.3}
   if(this.goal!==null){const d=((this.goal-this.yaw+Math.PI)%TAU+TAU)%TAU-Math.PI;this.yaw+=d*k;if(Math.abs(d)<.002)this.goal=null}else if(!this.held){const T=kart&&this.run&&this.idle>5?tour[Math.max(0,this.leg())]:0;if(T){const d=((T[4]+.10*Math.sin(this.t*.5)-this.yaw+Math.PI)%TAU+TAU)%TAU-Math.PI;this.yaw+=clamp(d*(1-Math.exp(-dt*1.5)),-dt*1.3,dt*1.3)}this.yaw+=this.vel*dt;this.vel*=Math.exp(-dt*2.6);this.idle+=dt;if(this.run&&!kart&&this.idle>3.2)this.yaw+=dt*.16*Math.min(1,(this.idle-3.2)/2)}
   this.gridNow+=(this.grid-this.gridNow)*k;this.glassNow+=(this.glass-this.glassNow)*k;this.now.forEach((a,i)=>a.forEach((v,j)=>a[j]+=(this.tone[i][j]-v)*k))
   if(this.see&&this.sweep<c.span*1.2)this.sweep+=dt*c.span*.52;const sw=this.sweep
   if(kart){const T=this.leg()>=0&&this.idle>5?tour[this.leg()]:0,e=this.run?1-Math.exp(-dt*1.5):0;this.near=mix(this.near,T?T[5]:1,this.idle>5?e:k);this.mid=this.mid.map((v,i)=>mix(v,T?mix(c.centre[i],T[2][i],(1-T[5])*1.9):c.centre[i],this.idle>5?e:k))}
   const a=W/H,f=3.4,cs=Math.cos(this.pitch),dist=Math.max(c.r*f/.90,c.rx*f/(.94*a))*this.near,dir=[Math.sin(this.yaw)*cs,Math.sin(this.pitch),Math.cos(this.yaw)*cs],eye=this.mid.map((v,i)=>v+dir[i]*dist)
   const V=look(eye,this.mid),PV=mul(persp(f,a,Math.max(.2,dist-2),dist+3.2,0,0),V),turn=(x,y,z)=>nrm([x*Math.cos(this.yaw)+z*Math.sin(this.yaw),y,-x*Math.sin(this.yaw)+z*Math.cos(this.yaw)])
 const pose=kart?kartPose(this.wa,.34*Math.sin(this.t*.7)*(.6+.4*Math.sin(this.t*.23+1))):{},put=(u,n)=>gl.uniformMatrix4fv(u.mm,false,pose[n]||ONE),lap=this.t%9.2,scan=kart&&this.t>2.4&&lap<4.4?1.05-lap/4.4*2.3:99
   const step=this.leg();if(kart)this.guide(step,PV)
   const key=turn(-.62,.95,.78),rA=turn(.92,.22,-.62),rB=turn(-.95,.35,-.5),SM=mul(ortho(c.light,1,7),look(c.centre.map((v,i)=>v+key[i]*4),c.centre))
   gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.viewport(0,0,this.sz,this.sz);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(this.depth.p);gl.uniformMatrix4fv(this.depth.u.sm,false,SM);gl.bindVertexArray(this.va);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);for(const g of this.solid){put(this.depth.u,g[0]);gl.drawElements(gl.TRIANGLES,g[2]*6,gl.UNSIGNED_INT,g[1]*24)}gl.disable(gl.POLYGON_OFFSET_FILL)
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   for(const [i,t] of [this.tx[0],this.tx[1],this.st].entries()){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)}
   const F=this.floor;gl.useProgram(F.p);gl.bindVertexArray(this.vf);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniformMatrix4fv(F.u.vp,false,PV);gl.uniformMatrix4fv(F.u.sm,false,SM);gl.uniform1i(F.u.shade,2);gl.uniform1f(F.u.time,this.t);gl.uniform1f(F.u.rad,c.floor);gl.uniform1f(F.u.roll,kart?this.wa*.141%.25:0);put(F.u,'');gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_INT,0)
   const {p,u}=this.main;gl.useProgram(p);gl.bindVertexArray(this.va);gl.depthMask(true);gl.disable(gl.BLEND);gl.uniformMatrix4fv(u.vp,false,PV);gl.uniformMatrix4fv(u.sm,false,SM);gl.uniform1i(u.paint,0);gl.uniform1i(u.relief,1);gl.uniform1i(u.shade,2);gl.uniform3fv(u.eye,eye);gl.uniform3fv(u.key,key);gl.uniform3fv(u.rimA,rA);gl.uniform3fv(u.rimB,rB)
   gl.uniform3fv(u.suit,this.now.flat());gl.uniform4fv(u.pal,this.d.p.flatMap(x=>[...lin(x[0]),x[1]]));gl.uniform1fv(u.metal,this.d.p.map(x=>x[2]));gl.uniform1f(u.time,this.t);gl.uniform1f(u.sweep,sw);gl.uniform1f(u.span,c.span);gl.uniform1f(u.grid,this.gridNow);gl.uniform1f(u.textured,this.d.tex?1:0);gl.uniform1f(u.glass,0);gl.uniform1f(u.scan,scan);gl.uniform1f(u.links,pose.links%80||0);gl.uniform1f(u.fire,pose.fire||0)
   const on=step<0?[]:tour[step][3],part=g=>{const n=g[0];this.hot[n]=mix(this.hot[n]||0,on.includes(n)?1:0,1-Math.exp(-dt*5));gl.uniform1f(u.hot,n[0]==='~'&&n!=='~engine'?-1:this.hot[n]);put(u,n);gl.drawElements(gl.TRIANGLES,g[2]*6,gl.UNSIGNED_INT,g[1]*24)}
   for(const g of this.solid)part(g)
   if(this.clear.length){gl.enable(gl.BLEND);gl.depthMask(false);const G=this.glassNow;gl.enable(gl.CULL_FACE);for(const s of [gl.FRONT,gl.BACK]){gl.cullFace(s);for(const g of this.clear){gl.uniform1f(u.glass,g[0]==='~engine'?1:Math.max(.501,.5+G*.5));part(g)}}gl.disable(gl.CULL_FACE);gl.depthMask(true)}
  }
  leg(){return this.kind==='kart'&&this.t>2.2?Math.floor((this.t-2.2)/STEP)%tour.length:-1}
  guide(step,PV){const e=this.tag;if(!e)return;if(step<0){e.classList.remove('on');return}
   const [n,d,p]=tour[step];if(this.step!==step){this.step=step;e.querySelector('b').textContent=n;e.querySelector('span').textContent=d}
   const q=[0,1,3].map(r=>PV[r]*p[0]+PV[4+r]*p[1]+PV[8+r]*p[2]+PV[12+r]),W=this.cv.clientWidth,H=this.cv.clientHeight,x=(q[0]/q[2]*.5+.5)*W,y=(.5-q[1]/q[2]*.5)*H,w=e.offsetWidth,copy=this.el.querySelector('.s3-copy>p'),floor=innerWidth<=1100&&copy?Math.max(4,copy.getBoundingClientRect().bottom-this.cv.getBoundingClientRect().top+14):4,top=Math.max(floor,clamp(H*(W<600?.02:.10),4,Math.max(4,y-e.offsetHeight-26))),into=(this.t-2.2)%STEP
   const left=clamp(x-22,6,W-w-6);e.style.transform='translate('+(this.cv.offsetLeft+left).toFixed(1)+'px,'+(this.cv.offsetTop+top).toFixed(1)+'px)';e.style.setProperty('--x',(x-left).toFixed(1)+'px');e.style.setProperty('--h',Math.max(0,y-top-e.offsetHeight).toFixed(1)+'px');e.classList.toggle('on',into>1&&into<STEP-.25)}
  bind(){const el=this.cv;let x=0,y=0,t=0
   el.addEventListener('pointerdown',e=>{if(e.button)return;this.held=true;this.goal=null;this.vel=0;x=e.clientX;y=e.clientY;t=e.timeStamp;el.setPointerCapture(e.pointerId)})
   el.addEventListener('pointermove',e=>{if(!this.held)return;const d=(x-e.clientX)*.0085,s=Math.max(8,e.timeStamp-t)/1000;this.yaw+=d;this.vel=mix(this.vel,d/s,.4);if(e.pointerType==='mouse')this.pitch=clamp(this.pitch+(e.clientY-y)*.004,-.02,.85);x=e.clientX;y=e.clientY;t=e.timeStamp;this.idle=0;ask()})
   const up=()=>{this.held=false;this.idle=0;this.mark();ask()};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)
   el.addEventListener('keydown',e=>{const s={ArrowLeft:-.35,ArrowRight:.35}[e.key];if(s){e.preventDefault();this.goal=(this.goal??this.yaw)+s;this.idle=0;this.mark();ask()}})
   el.addEventListener('webglcontextlost',e=>{e.preventDefault();this.state='lost'});el.addEventListener('webglcontextrestored',()=>{this.state=0;this.load()})
   for(const b of this.el.querySelectorAll('[data-turn],[data-lines],[data-suit],[data-body]'))b.addEventListener('click',()=>{const d=b.dataset;this.idle=0
    if(d.turn!==undefined){this.goal=+d.turn;this.vel=0;this.pitch=this.c.pitch}else if(d.lines!==undefined)this.grid=+d.lines;else if(d.suit)this.tone=suits[d.suit].map(lin);else this.glass=+d.body
    const key=['turn','lines','suit','body'].find(k=>d[k]!==undefined);for(const o of this.el.querySelectorAll('[data-'+key+']'))o.setAttribute('aria-pressed',String(o===b));ask()})
   const go=this.el.querySelector('[data-run]'),say=()=>{if(go){go.textContent=this.run?'Pause motion':'Play motion';go.setAttribute('aria-pressed',String(this.run))}};say();if(go)go.onclick=()=>{this.run=!this.run;this.last=0;say();ask()}}
  mark(){for(const o of this.el.querySelectorAll('[data-turn]'))o.setAttribute('aria-pressed','false')}
 }
 const all=[...document.querySelectorAll('[data-stage]')].map(e=>new Stage(e));let frame=0
 function tick(t){frame=0;for(const s of all)if(s.on&&s.state==='ready'){const dt=Math.min(.05,(t-(s.last||t-16))/1000);s.last=t;s.draw(dt)}if(!still.matches)ask();else if(all.some(s=>s.on&&(s.run||s.goal!==null||s.held)))ask()}
 const ask=()=>{if(!frame&&!document.hidden&&all.some(s=>s.on&&s.state==='ready'))frame=requestAnimationFrame(tick)}
 const near=new IntersectionObserver(r=>r.forEach(e=>e.isIntersecting&&all.find(s=>s.el===e.target).load()),{rootMargin:'900px 0px'}),show=new IntersectionObserver(r=>{for(const e of r){const s=all.find(s=>s.el===e.target);s.on=e.isIntersecting;s.last=0;if(e.intersectionRatio>.35)s.see=true}ask()},{threshold:[0,.36]})
 for(const s of all){near.observe(s.el);show.observe(s.el)}
 addEventListener('resize',ask,{passive:true});document.addEventListener('visibilitychange',ask);still.addEventListener('change',ask)
 window.k71Stages=all
})()
