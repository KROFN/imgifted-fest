export type Direction = { id:string; name:string; texture:string }
export const directions:Direction[] = [
  'Литературное чтение','Танцевальное творчество','Вокальное творчество',
  'Медиа, дизайн и музыка','Театр моды и арт','Театральное творчество',
  'Фото и техническое творчество'
].map((name,i)=>({id:'0'+(i+1),name,texture:'/assets/material-0'+(i+1)+'.webp'}))

export const officialFestivalInfo = {
  announcementUrl:'https://www.rbologoe.ru/about/info/anounces/11182/'
}
