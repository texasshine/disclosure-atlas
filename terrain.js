/* Terrain is derived from the atlas relief, elevation and coastline model.
   Sample one map at the resolution appropriate to this display. */
const tile=document.createElement('canvas'),rad=Math.PI/180
let texW=2048,cache=''
async function loadTerrain(){
  const compact=matchMedia('(max-width: 800px), (max-height: 530px), (pointer: coarse)').matches
  const files=compact?['terrain-small.jpg','terrain.jpg']:['terrain.jpg','terrain-small.jpg']
  for(const file of files){
    try{
      const im=new Image()
      im.src=file
      await im.decode()
      const c=document.createElement('canvas')
      texW=c.width=im.naturalWidth
      c.height=im.naturalHeight
      const g=c.getContext('2d')
      g.drawImage(im,0,0)
      tex=g.getImageData(0,0,c.width,c.height).data
      c.width=c.height=1
      draw()
      return
    }catch(err){console.warn('Could not load terrain',file,err)}
  }
  $('error').hidden=false
}
window.addEventListener('DOMContentLoaded',loadTerrain)
function raster(x,y,R,w,h){
let q=fast||spinning?.69:Math.min(scale,1.6),tw=Math.ceil(Math.min(w,2*R)*q),th=Math.ceil(Math.min(h,2*R)*q),ck=[tw,th,lon,lat,R,q,!!tex].join()
if(cache!==ck){cache=ck;tile.width=tw;tile.height=th;let g=tile.getContext('2d'),im=g.createImageData(tw,th),b=im.data,si=Math.sin(lat*rad),co=Math.cos(lat*rad),A=texW/(2*Math.PI)
for(let j=0;j<th;j++){let v=(th/2-j)/(R*q)
for(let i=0;i<tw;i++){let u=(i-tw/2)/(R*q),k=1-v*v-u*u;if(k<0)continue;let t=Math.sqrt(k),ix=((Math.atan2(u,t*co-v*si)*A+lon*texW/360+1.5*texW)|0)&(texW-1),iy=clamp((texW/4-Math.asin(v*co+t*si)*A)|0,0,texW/2-1),o=4*(iy*texW+ix),a=4*(j*tw+i),l=.58+.45*t-.19*u+.12*v,rim=100*(1-t)**5
let el=tex?tex[o]:11,w=tex?tex[o+1]:46,sea=el<56;b[a]=(sea?4+el*.28:el*.34)*l+rim*.48;b[a+1]=(sea?w*.52:el*.51+7)*l+rim;b[a+2]=(sea?w*.88+5:el*.59+18)*l+rim*1.13;b[a+3]=255}}g.putImageData(im,0,0)}
ctx.drawImage(tile,x-tw/q/2,y-th/q/2,tw/q,th/q)}
function circle(x,y,r,fill,stroke,width=1){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
function text(s,x,y,c,size=13,center=true,serif=false){ctx.font=(serif?'italic ':'500 ')+size+'px '+(serif?'Georgia':'system-ui');ctx.textAlign=center?'center':'left';ctx.lineJoin='round';ctx.strokeStyle='#06111aeb';ctx.lineWidth=3;ctx.strokeText(s,x,y);ctx.fillStyle=c;ctx.fillText(s,x,y)}

