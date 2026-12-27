import type { Direction } from './data/festival'

export async function drawPoster(item:Direction, index:number){
  const photo=new Image(), strip=new Image()
  photo.src=index===1?'/assets/leap.webp':'/assets/scenes.webp'
  strip.src=item.texture
  await Promise.all([photo.decode(),strip.decode(),document.fonts.ready])
  const canvas=document.createElement('canvas')
  canvas.width=1200
  canvas.height=1600
  const ctx=canvas.getContext('2d')!
  ctx.fillStyle='#be321c'
  ctx.fillRect(0,0,1200,1600)
  const frame=index>1?index-1:0
  const w=index===1?photo.width:photo.width/3
  const h=index===1?photo.height:photo.height/2
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(0,0)
  ctx.lineTo(1200,0)
  ctx.lineTo(1200,1010)
  ctx.lineTo(0,1170)
  ctx.clip()
  ctx.drawImage(photo,w*(frame%3)+4,h*Math.floor(frame/3)+4,w-8,h-8,0,96,1200,1160)
  ctx.restore()
  ctx.save()
  ctx.translate(0,1115)
  ctx.rotate(-.132)
  ctx.drawImage(strip,0,0,1230,76)
  ctx.restore()
  ctx.fillStyle='#efe0c8'
  ctx.fillRect(0,0,1200,98)
  ctx.font='700 47px "PT Mono", monospace'
  ctx.fillStyle='#201c18'
  ctx.fillText('Я ТАЛАНТЛИВ',44,65)
  ctx.fillText('№ '+item.id,1010,65)
  ctx.fillStyle='#fff0d6'
  ctx.font='42px "PT Mono", monospace'
  ctx.fillText('Бологое / 26.01 – 06.02.2026',48,1550)
  ctx.font='italic 1000 135px "Roboto Condensed Variable",sans-serif'
  ctx.letterSpacing='-6px'
  const lines=[
    ['Литературное','чтение'],['Танцевальное','творчество'],['Вокальное','творчество'],
    ['Медиа, дизайн','и музыка'],['Театр моды','и арт'],['Театральное','творчество'],
    ['Фото и техническое','творчество']
  ][index]
  lines.forEach((line,i)=>ctx.fillText(line.toUpperCase(),42,1300+120*i,1100))
  return canvas
}

export async function savePoster(item:Direction,canvas:HTMLCanvasElement){
  const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject()))
  const link=document.createElement('a')
  link.href=URL.createObjectURL(blob)
  link.download='ya-talantliv-'+item.id+'.png'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}