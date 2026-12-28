/* The 3D turntable: one character per category. Drag, tap or use the arrows. */
{
const cv=document.getElementById('cv'),box=document.getElementById('stage'),{CATS,setCat}=window.LIB;
const run=()=>{
K.toy();const{pos,sc3,face3,file3,folder3,board3,giveLimbs,logo3,logoRun,blink,txt3,INK}=K;
const r=new T3.WebGLRenderer({canvas:cv,alpha:true,antialias:true});r.shadowMap.enabled=true;r.shadowMap.type=T3.PCFSoftShadowMap;r.toneMapping=T3.ACESFilmicToneMapping;r.toneMappingExposure=1.12;
const s=new T3.Scene(),cam=new T3.PerspectiveCamera(26,1,.5,90);const pm=new T3.PMREMGenerator(r);s.environment=pm.fromScene(new T3.RoomEnvironment(),.04).texture;s.environmentIntensity=.62;pm.dispose();
const sun=new T3.DirectionalLight('#fff3e0',2.7);sun.position.set(7,16,15);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:1,far:50});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;s.add(sun,new T3.HemisphereLight('#ffffff','#a08070',.7));
const fl=new T3.Mesh(new T3.CircleGeometry(40,48),new T3.ShadowMaterial({color:'#3a1a00',opacity:.28}));fl.rotation.x=-Math.PI/2;fl.position.y=-.341;fl.receiveShadow=true;s.add(fl);
const disc=cyl3(6.9,6.7,.34,'#ffffff','gloss',{at:[0,-.34,0],seg:72});const ring=new T3.Group();s.add(ring);ring.add(disc);for(let i=0;i<28;i++){const a=i/28*Math.PI*2;ring.add(ball3(.1,INK,'gloss',{at:[Math.sin(a)*6.45,.02,Math.cos(a)*6.45],cast:false}))}
const living=(obj,k,w,ay,lx)=>{const g=new T3.Group(),b=new T3.Group();g.body=b;obj.scale.setScalar(k);b.add(obj);g.add(b);giveLimbs(g,b,{w,ay,lx:lx||.5});g.face=obj.face;return g};
const robot=()=>{const o=new T3.Group();o.add(box3(2.5,1.9,1.3,'#ffffff','gloss',{at:[0,1.25,0],r:.42}),box3(1.7,1.15,1,C.violet,'gloss',{r:.3}),cyl3(.07,.07,.55,INK,'gloss',{at:[0,3.1,0]}),ball3(.2,C.red,'gloss',{at:[0,3.75,0]}),ball3(.17,C.amber,'gloss',{at:[0,.62,.5]}));for(const q of[-1,1])o.add(cyl3(.3,.3,.32,C.violet,'gloss',{at:[q*1.15,2.2,0],rot:[0,0,-q*90]}));o.face=face3(.8);pos(o.face,0,2.3,.68);o.add(o.face);return living(o,.86,.86,.75,.42)};
const clap=()=>{const o=new T3.Group();o.add(box3(3,2,.42,'#2b2540','gloss',{r:.2}));const top=pos(new T3.Group(),-1.45,2.04,0);top.add(box3(3,.46,.42,'#ffffff','gloss',{at:[1.45,0,0],r:.12}));for(let i=0;i<4;i++){const q=box3(.36,.47,.44,'#2b2540','gloss',{at:[.45+i*.72,-.002,0],r:.03});q.geometry=q.geometry.clone().applyMatrix4(new T3.Matrix4().makeShear(0,0,.45,0,0,0));top.add(q)}o.add(top);o.top=top;o.face=face3(.86);pos(o.face,0,1.2,.24);o.add(o.face);const g=living(o,.95,1.4,.9);g.top=top;return g};
const pad=()=>{const o=new T3.Group();o.add(box3(2.4,1.5,.8,'#ffffff','gloss',{at:[0,.35,0],r:.38}));for(const q of[-1,1]){const h=ball3(.78,'#ffffff','gloss',{at:[q*1.2,.72,0]});h.scale.set(.9,1.15,.6);o.add(h)}for(const[x,y,c]of[[1.3,1.05,C.red],[1.55,.78,C.amber],[1.05,.78,C.blue],[1.3,.52,C.green]])o.add(ball3(.13,c,'gloss',{at:[x,y,.48]}));o.add(box3(.56,.2,.16,INK,'gloss',{at:[-1.3,.68,.42],r:.05}),box3(.2,.56,.16,INK,'gloss',{at:[-1.3,.5,.42],r:.05}));o.face=face3(.66);pos(o.face,0,1.32,.43);o.add(o.face);return living(o,1,1.75,.9)};
const lg=new T3.Group(),L=logo3();lg.add(pos(L,0,2.15,0));
const fi=file3({label:'SKILL'});if(fi.gs)fi.gs.visible=false;
const fo=folder3('REPOS');fo.remove(fo.children[1]);const bd=board3('GROWTH');bd.bars.forEach(b=>b.position.y=.25);
const A_=[lg,fi,living(fo,.62,1.45,1),robot(),living(bd,.78,1.35,1.4),clap(),pad()],N=A_.length,R=4.7;
A_.forEach((g,i)=>{const a=i/N*Math.PI*2;pos(g,Math.sin(a)*R,0,Math.cos(a)*R);g.rotation.y=a;ring.add(g);g.traverse(o=>o.userData.i=i)});
let tgt=0,rot=0,vel=0,cur=0,t0=0,drag=null,mx=0,my=0,seen=true,last=0;const calm=matchMedia('(prefers-reduced-motion:reduce)');
window.turnTo=i=>{const w=-i/N*Math.PI*2;tgt=w+Math.round((rot-w)/(Math.PI*2))*Math.PI*2;if(i!==cur){cur=i;t0=performance.now()/1000}kick()};
const size=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.setSize(w,h,false);cam.aspect=w/h;const wide=w>760;cam.fov=wide?25:33;cam.position.set(0,wide?6.2:7.4,wide?24:23);cam.lookAt(0,wide?1.9:2.9,0);if(wide)cam.setViewOffset(w,h,-w*.17,0,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix();kick()};
const eyes=(f,q,i)=>f&&f.set({look:[cl(mx-(i===cur?.15:0),-1,1),cl(my,-1,1)],blink:blink(q,i),...(i===cur?{mouth:'open',talk:.65+.3*Math.sin(q*7)}:{mouth:'smile'})});
const draw=now=>{const still=calm.matches,q=still?2:now/1000,u=now/1000-t0,dt=Math.min(.05,(now-last)/1000||.016);last=now;
 if(!drag){const a=(tgt-rot)*60-vel*12;vel+=a*dt;rot+=vel*dt;if(still){rot=tgt;vel=0}}ring.rotation.y=rot;
 A_.forEach((g,i)=>{const on=i===cur,j=on&&u<1.1&&!still?Math.abs(Math.sin(u*8.5))*.75*(1-u/1.1):0;g.position.y=j;g.scale.setScalar(on?1.12:.92);if(g.idle){g.idle(still?1:q,i*1.3);if(on)i===2||i===4?g.cheer(q):g.wave(q);eyes(g.face,q,i)}});
 A_[5].top.rotation.z=cur===5&&!still?Math.max(0,Math.sin(q*4))*.5:.12;bd.bars.forEach((b,i)=>b.scale.y=(.5+i*.32)*(cur===4?.75+.35*Math.sin(q*3-i*.6):.8));
 logoRun(L,cur===0&&!still?u:30,0,[]);L.rotation.y=cur===0&&!still?Math.sin(q*1.3)*.35:0;r.render(s,cam)};
let raf=0;const loop=n=>{raf=0;draw(n);if(seen&&!document.hidden&&(!calm.matches||drag||Math.abs(tgt-rot)>.002))raf=requestAnimationFrame(loop)};const kick=()=>{if(!raf&&seen)raf=requestAnimationFrame(loop)};
const sizer=new ResizeObserver(size);sizer.observe(cv);const eye=new IntersectionObserver(e=>{seen=e[0].isIntersecting;kick()});eye.observe(cv);document.addEventListener('visibilitychange',kick);
const ray=new T3.Raycaster(),pt=new T3.Vector2();
cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,r:rot,m:0};cv.setPointerCapture(e.pointerId);kick()});
box.addEventListener('pointermove',e=>{const b=cv.getBoundingClientRect();mx=(e.clientX-b.left)/b.width*2-1;my=1-(e.clientY-b.top)/b.height*2;if(drag){const d=e.clientX-drag.x;drag.m=Math.max(drag.m,Math.abs(d));rot=drag.r+d*.0065;vel=0;kick()}});
const end=e=>{if(!drag)return;const d=drag;drag=null;if(e.type==='pointerup'&&d.m<8){const b=cv.getBoundingClientRect();pt.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(pt,cam);const h=ray.intersectObjects(A_,true)[0];if(h){const i=h.object.userData.i;setCat(CATS[i][0]);t0=performance.now()/1000}kick();return}const i=((Math.round(-rot/(Math.PI*2)*N)%N)+N)%N;setCat(CATS[i][0])};
cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
t0=performance.now()/1000;const c0=CATS.findIndex(c=>c[0]===document.getElementById('now').textContent);if(c0>0)window.turnTo(c0);size()};
const fail=()=>{cv.hidden=true;document.getElementById('flat').hidden=false};
Promise.race([document.fonts.load('900 40px HeadF').catch(()=>{}),new Promise(k=>setTimeout(k,2500))]).then(()=>{try{run()}catch(e){console.error(e);fail()}});
}
