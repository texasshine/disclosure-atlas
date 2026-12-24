const $=id=>document.getElementById(id),can=$('world'),ctx=can.getContext('2d'),clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
let W,H,R,X,Y,scale=1,tex,fast=false,spinning=false,lon=-64,lat=27,zoom=1,selected=null,visible=[],regions=[],land,borders
const grid=d3.geoGraticule().step([15,15])(),ortho=d3.geoOrthographic().clipAngle(90).precision(.5),path=d3.geoPath(ortho,ctx)
function resize(){
 const w=$('map').clientWidth,h=$('map').clientHeight
 if(!w||!h)return
 W=w;H=h;scale=Math.min(devicePixelRatio||1,2);can.width=W*scale;can.height=H*scale
 ctx.setTransform(scale,0,0,scale,0,0)
 const sky=$('sky'),g=sky.getContext('2d');let a=sky.width=sky.clientWidth*scale,b=sky.height=sky.clientHeight*scale
 let seed=79,random=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<a*b/scale/scale/610;i++){g.fillStyle='rgba(194,223,255,'+(.08+random()**3*.65)+')';g.beginPath();g.arc(random()*a,random()*b,(.22+random()**3*.91)*scale,0,Math.PI*2);g.fill()}
 draw()
}
let frame,finish
function render(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw()})}
function moving(){fast=true;render();clearTimeout(finish);finish=setTimeout(()=>{fast=false;render()},130)}
function prepare(r){
 let a=r.p[0]*rad,b=r.p[1]*rad
 r.vx=Math.cos(a)*Math.cos(b);r.vy=Math.sin(a)*Math.cos(b);r.vz=Math.sin(b)
}
function draw(){
 if(!W||!H)return
 let slim=W<580,top=slim&&H>320?35:0
 X=W*.49;Y=(H+top)*.495
 if(H<315){X=W*.49;Y=H*.50}
 R=Math.min(W*(slim?.413:.423),(H-top)*(slim?.448:.425))*zoom
 ctx.clearRect(0,0,W,H)
 let glow=ctx.createRadialGradient(X,Y,R*.93,X,Y,R*1.29)
 glow.addColorStop(0,'#4fc3fc30');glow.addColorStop(.38,'#2282b519');glow.addColorStop(1,'#11417300')
 circle(X,Y,R*1.29,glow)
 if(zoom<1.2){
  circle(X,Y,R+12,null,'#97c6de30',.8)
  for(let i=0;i<180;i++){const a=i*Math.PI/90,c=Math.cos(a),s=Math.sin(a),r=R+12,t=r+(i%5?3:7);ctx.beginPath();ctx.moveTo(X+c*r,Y+s*r);ctx.lineTo(X+c*t,Y+s*t);ctx.strokeStyle=i%5?'#91b2cc42':'#b2ced477';ctx.lineWidth=1;ctx.stroke()}
 }
 raster(X,Y,R,2*Math.max(X,W-X)+6,2*Math.max(Y,H-Y)+6)
 ortho.rotate([-lon,-lat]).translate([X,Y]).scale(R)
 function lines(data,color,width){if(!data)return;ctx.beginPath();path(data);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
 if(!fast||zoom<4){lines(grid,'#7fbbdc27',.65);lines(borders,'#c4d9df47',.62);lines(land,'#98c9db61',.76)}
 circle(X,Y,R,null,'#9cdbf1a6',1.1)
 let cl=Math.cos(lon*rad),sl=Math.sin(lon*rad),ca=Math.cos(lat*rad),sa=Math.sin(lat*rad)
 let bins=new Map(),pts=[],sz=slim?15:21,active
 for(let item of visible){
   let u=cl*item.vx+sl*item.vy,depth=ca*u+sa*item.vz
   if(depth<0.01)continue
   let x=X+R*(cl*item.vy-sl*item.vx),y=Y-R*(ca*item.vz-sa*u)
   if(x<0||x>W||y<0||y>H)continue
   if(selected===item)active={x,y}
   let id=(x/sz|0)+10000*(y/sz|0),g=bins.get(id)
   if(!g){g={x:0,y:0,items:[]};bins.set(id,g)}
   g.items.push(item);g.x+=x;g.y+=y;pts.push([x,y])
 }
 ctx.fillStyle='#59f4ce88'
 for(let j=0;j<pts.length;j++){let p=pts[j];ctx.fillRect(p[0]-.85,p[1]-.85,1.7,1.7)}
 regions=Array.from(bins.values()).sort((a,b)=>a.items.length-b.items.length)
 for(let g of regions){
  let n=g.items.length;g.x/=n;g.y/=n
  let r=g.r=(slim?.83:1)*(n>85?10:2.3+Math.log(n)*.86)
  if(!fast){let halo=ctx.createRadialGradient(g.x,g.y,0,g.x,g.y,r*2.6);halo.addColorStop(0,'#4fffdabc');halo.addColorStop(1,'#19e6b600');circle(g.x,g.y,r*2.6,halo)}
  if(n>85){circle(g.x,g.y,r,'#0f4d51','#8afddd',1.15);circle(g.x,g.y,r*.50,'#90ffda')}
  else circle(g.x,g.y,r,n<4?'#83ffda':'#69f1c6',n<4?'#0e705c88':'#106053',.75)
 }
 if(active){
  const {x,y}=active
  circle(x,y,17,'#ffb34e33','#ffc57c8a');circle(x,y,10,'#2c271f','#ffbf70',1.5);circle(x,y,5.3,'#ffbe63')
  let name=selected.h||selected.t
  if(name.length>23)name=name.slice(0,22)+'…'
  ctx.font='700 '+(slim?12:14)+'px DM, sans-serif'
  const wid=ctx.measureText(name).width+20,s=x+wid+32>W-50?-1:1,h=y+58>H-8?-1:1
  let left=clamp(x+25*s-(s<0?wid:0),6,W-wid-6),base=y+34*h
  ctx.strokeStyle='#ffc67c';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+10*s,y+10*h);ctx.lineTo(x+34*s,base);ctx.stroke()
  ctx.beginPath();ctx.roundRect(left,base-14,wid,28,6);ctx.fillStyle='#111c29f7';ctx.fill();ctx.strokeStyle='#ffbf70a1';ctx.stroke()
  ctx.fillStyle='#ffd18a';ctx.textAlign='left';ctx.fillText(name,left+10,base+5)
 }
}
function near(x,y){let best,dist=matchMedia('(pointer: coarse)').matches?19:14
 for(let g of regions){let d=Math.hypot(x-g.x,y-g.y);if(d<dist){dist=d;best=g}}return best}
function viewZoom(d){zoom=clamp(zoom*d,.86,32);moving()}
function homePosition(){lon=-64;lat=27;zoom=1;render()}
function center(r,z){if(!r?.p)return;lon=r.p[0];lat=clamp(r.p[1],-89.99,89.99);zoom=z||1.27;moving()}
let pointers=new Map(),drag,start,travel=0,sep=0
function distance(){let [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
can.addEventListener('pointerdown',e=>{can.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});$('tip').hidden=true;drag=[e.clientX,e.clientY];travel=pointers.size===1?0:100;if(pointers.size===2)sep=distance()})
can.addEventListener('pointermove',e=>{
 if(pointers.has(e.pointerId)){
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(pointers.size===2){let l=distance();if(sep>3)viewZoom(l/sep);sep=l;return}
 let dx=e.clientX-drag[0],dy=e.clientY-drag[1];travel+=Math.abs(dx)+Math.abs(dy);drag=[e.clientX,e.clientY]
 if(travel>3){lon=((lon-dx*67/R+540)%360)-180;lat=clamp(lat+dy*67/R,-89.99,89.99);moving()}return}
 if(e.pointerType!=='mouse')return
 let m=near(e.offsetX,e.offsetY),tip=$('tip');can.style.cursor=m?'pointer':'grab';tip.hidden=!m
 if(m){let n=m.items.length;tip.textContent=n>1?fmt(n)+' records · Open group':m.items[0].t+' · '+dateOf(m.items[0]);tip.style.left=clamp(e.offsetX+16,4,W-tip.offsetWidth-5)+'px';tip.style.top=Math.max(4,e.offsetY-tip.offsetHeight-14)+'px'}
})
function end(e){
 if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId)
 if(pointers.size){let a=pointers.values().next().value;drag=[a.x,a.y];return}
 if(e.type==='pointerup'&&travel<7){
  let g=near(e.offsetX,e.offsetY);if(g){if(g.items.length===1)pick(g.items[0],false);else browse(g.items)}
 }
 can.style.cursor='grab'
}
can.onpointerup=end;can.onpointercancel=end;can.onpointerleave=()=>$('tip').hidden=true
can.addEventListener('wheel',e=>{e.preventDefault();$('tip').hidden=true;viewZoom(Math.exp(clamp(-e.deltaY*.0018,-.32,.32)))},{passive:false})
can.onkeydown=e=>{let k=e.key;if(k.startsWith('Arrow')){e.preventDefault();lon+=((k==='ArrowRight')-(k==='ArrowLeft'))*15/zoom;lat=clamp(lat+((k==='ArrowUp')-(k==='ArrowDown'))*12/zoom,-89,89);moving()}if(k==='+'||k==='=')viewZoom(1.4);if(k==='-')viewZoom(1/1.4)}
$('in').onclick=()=>viewZoom(1.5);$('out').onclick=()=>viewZoom(1/1.5);$('reset').onclick=()=>{if(selected?.p)center(selected,1);else homePosition()}
$('expand').onclick=()=>{let b=$('stage').classList.toggle('wide');$('expand').innerHTML=icon(b?'minimize':'maximize');icons();resize()}
new ResizeObserver(resize).observe($('map'))
