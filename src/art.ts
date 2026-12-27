// Each glyph uses the same 100 × 160 printing block.
const glyph: Record<string,string> = {
  Я:'M98 0H44Q2 0 2 44V58Q2 89 21 99L0 160H41L57 106H60V160H98ZM60 32V75H53Q40 75 40 62V45Q40 32 53 32Z',
  Т:'M0 0H100V36H70V160H30V36H0Z',
  А:'M0 160L20 0H80L100 160H61L59 134H41L39 160ZM44 103H56L50 35Z',
  Л:'M2 160V125Q16 125 16 111L20 0H98V160H60V34H53L51 116Q50 160 12 160Z',
  Н:'M2 0H41V61H59V0H98V160H59V96H41V160H2Z',
  И:'M2 0H37V78L61 0H98V160H63V82L39 160H2Z',
  В:'M2 0H54Q96 0 96 37V47Q96 70 79 76Q99 82 99 105V120Q99 160 58 160H2ZM40 30V62H47Q59 62 59 50V42Q59 30 47 30ZM40 93V130H48Q61 130 61 118V105Q61 93 48 93Z',
}
export const letters = Array.from('ЯТАЛАНТЛИВ', (letter,i)=>({path:glyph[letter],x:i*102+(i?32:0)}))
export const acts = [
  ['Чтение','#ff3216'],['Танец','#3933ff'],['Вокал','#ff4499'],['Медиа и музыка','#15ae63'],
  ['Мода и арт','#ff7312'],['Театр','#9236ff'],['Фото и техника','#0088fb']
]
export const paper='#f5f3eb'
const {cos,sin,PI,max,min,sqrt}=Math

// Sweep a variable-radius tube. Store only the nearest surface and shade it
// once, so the poster can be printed even on devices without WebGL.
export function render(canvas:HTMLCanvasElement,index:number,size:number){
  const ctx=canvas.getContext('2d')
  if(!ctx)return
  canvas.width=canvas.height=size
  const pixels=ctx.createImageData(size,size)
  const z=new Float32Array(size*size).fill(-Infinity)
  const color=parseInt(acts[index][1].slice(1),16)
  const rgb=[color>>16,(color>>8)&255,color&255]
  const count=Math.ceil(size*1.25)
  const path=Array.from({length:count},(_,i)=>{
    const t=i/count*2*PI
    const a=2*t+.45, b=3*t
    const l=1+.43*cos((index+2)*t)
    const [x,y,h]=[
      [sin(t)+2*sin(a), cos(t)-2*cos(a), -sin(b+.45)],
      [2.4*sin(t),1.85*sin(2*t+.3),cos(t)],
      [2.4*cos(t),1.6*sin(b),sin(t)],
      [1.9*l*cos(t),1.9*l*sin(t),sin(5*t)],
      [sin(3*t)+1.85*cos(2*t),cos(b)+1.85*sin(2*t),sin(5*t)],
      [2.35*sin(t),2*cos(t)+.9*cos(3*t),sin(2*t)],
      [2.15*cos(b),2.15*sin(2*t),cos(t+.5)]
    ][index]
    return [x,y,h,.68+.13*sin(b+1)+.07*cos(5*t)]
  })
  const bounds=[0,1].map(k=>[min(...path.map(p=>p[k]-p[3])),max(...path.map(p=>p[k]+p[3]))])
  const scale=size*.975/max(...bounds.map(([a,b])=>b-a))
  const [ox,oy]=bounds.map(([a,b])=>size/2-(a+b)*scale/2)
  for(const [u,v,w,radius] of path){
    const cx=ox+scale*u,cy=oy+scale*v,cz=scale*w,r=scale*radius
    for(let y=Math.ceil(cy-r);y<=cy+r;y++){
      const rr=r*r-(cy-y)**2,dx=sqrt(rr)
      for(let x=Math.ceil(cx-dx);x<=cx+dx;x++){
        const j=y*size+x
        if(z[j]>=cz+r)continue
        const d=cz+sqrt(rr-(x-cx)**2)
        if(d>z[j])z[j]=d
      }
    }
  }
  for(let j=size;j<z.length-size;j++){
    if(!isFinite(z[j]))continue
    const x=(z[j-1]-z[j+1])*.5,y=(z[j-size]-z[j+size])*.5
    const nz=1/sqrt(1+x*x+y*y),nx=nz?x*nz:0,ny=nz?y*nz:1
    const light=max(0,.52*nz-.42*nx-.74*ny)
    const gloss=max(0,.81*nz-.32*nx-.49*ny)**38
    const rim=max(0,.45*nz+.88*nx+.15*ny)**24
    const strip=Math.exp(-((ny+.5+.22*nx)**2)*460)*max(0,nz-.15)
    const fill=.43+.72*light+.12*z[j]/scale+.21*(1-nz)**3
    const spec=gloss*.87+rim*.61+strip*.48+.19*(1-nz)**5
    for(let c=0;c<3;c++)pixels.data[4*j+c]=rgb[c]*fill+spec*255
    pixels.data[4*j+3]=255
  }
  ctx.putImageData(pixels,0,0)
}

export function printPoster(index:number){
  const canvas=document.createElement('canvas'),art=document.createElement('canvas')
  canvas.width=1200
  canvas.height=1500
  const ctx=canvas.getContext('2d')!
  ctx.fillStyle=paper
  ctx.fillRect(0,0,1200,1500)
  ctx.fillStyle='#151513'
  ctx.font='700 36px Arial, sans-serif'
  ctx.fillText('XVI Фестиваль творчества',50,78)
  ctx.textAlign='right'
  ctx.fillText('Бологое, 2026',1150,78)
  render(art,index,1110)
  ctx.drawImage(art,45,92)
  ctx.save()
  ctx.translate(50,1145)
  ctx.scale(1100/1050,1.35)
  for(const {path,x} of letters){
    ctx.save()
    ctx.translate(x,0)
    ctx.fill(new Path2D(path),'evenodd')
    ctx.restore()
  }
  ctx.restore()
  ctx.fillText('26.01 – 06.02',1150,1450)
  ctx.textAlign='left'
  ctx.fillText('0'+(index+1)+' / '+acts[index][0],50,1450)
  canvas.toBlob(blob=>{
    if(!blob)return
    const link=document.createElement('a')
    link.href=URL.createObjectURL(blob)
    link.download='ya-talantliv-0'+(index+1)+'.png'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  })
}