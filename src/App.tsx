import { useEffect, useRef, useState } from 'react'
import { directions, officialFestivalInfo as info } from './data/festival'
import { drawPoster, savePoster } from './poster'
import '@fontsource-variable/roboto-condensed'
import '@fontsource-variable/roboto-condensed/wght-italic.css'
import '@fontsource/pt-mono'

const links = [
  ['about','О фестивале'],['directions','Направления'],['schedule','Расписание'],['participants','Участникам']
]
const faq = [
  ['Кто мог выступить?', 'Участники от четырёх лет. На сцену можно было выйти одному, вместе с семьёй или своим творческим коллективом.'],
  ['Обязательно было приезжать в Бологое?', 'В программе были очные и дистанционные номинации. Условия для каждой из них указаны в положении фестиваля.'],
  ['Как подать заявку?', 'Приём заявок на XVI фестиваль завершился 22 января 2026 года. Здесь можно посмотреть программу прошедшего сезона.'],
  ['Почему направлений семь?', 'В программе фестиваля было 12 номинаций. Для этой афиши мы объединили близкие жанры в семь направлений.']
]
const fragments = [
  'Стихотворение, басня или отрывок из прозы. Один голос ведёт сразу за нескольких героев.',
  'Сольный танец, дуэт или ансамбль. От первого шага до финального рисунка всей группы.',
  'Песня в исполнении солиста или вокального ансамбля.',
  'Инструментальная музыка, графический дизайн и работы, в которых звук соединяется с изображением.',
  'Эскиз, ткань, готовый костюм. Художники показывают свои работы, а сценой для коллекции становится подиум.',
  'Монолог, этюд или сцена из спектакля. В центре номера может оказаться даже кукла.',
  'Фотографии, модели и технические проекты. Здесь можно показать, как устроена и как работает собственная конструкция.'
]
function Arrow({angle=0}){
  return <svg aria-hidden="true" className="arrow" style={{transform:'rotate('+angle+'deg)'}} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.3"><path d="M1 16H30M17 3L30 16L17 29"/></svg>
}
function Mark(){
  return <a className="mark" href="#top" aria-label="Я талантлив, к началу"><b>Я</b>талантлив</a>
}
function Tear(){
  return <svg aria-hidden="true" className="tear" preserveAspectRatio="none" viewBox="0 0 600 18"><polygon points={'0,18 '+Array.from({length:601},(_,i)=>i+','+(7+Math.sin(i*.27)*2+Math.cos(i*.081)*3+Math.sin(i*i*84)*1.6)).join(' ')+' 600,18'}/></svg>
}
export default function App(){
  const [menu,setMenu]=useState(false)
  const [active,setActive]=useState(1)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState(false)
  const toggle=useRef<HTMLButtonElement>(null)
  const chosen=directions[active]
  const poster=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    let valid=true
    setBusy(true)
    setError(false)
    drawPoster(chosen,active).then(canvas=>{
      if(!valid || !poster.current)return
      poster.current.getContext('2d')?.drawImage(canvas,0,0)
      setBusy(false)
    }).catch(()=>{if(valid){setError(true);setBusy(false)}})
    return ()=>{valid=false}
  },[active,chosen])
  async function download(){
    setBusy(true)
    setError(false)
    try { await savePoster(chosen,poster.current!) }
    catch { setError(true) }
    finally { setBusy(false) }
  }
  return <>
    <header id="top" onKeyDown={e=>{if(e.key==='Escape'){setMenu(false);toggle.current?.focus()}}}>
      <Mark/>
      <nav id="links" className={menu?'open':''} onClick={()=>setMenu(false)}>
        {links.map(([id,label])=><a href={'#'+id} key={id}>{label}</a>)}
      </nav>
      <a className="jump" href="#posters" onClick={()=>setMenu(false)}>Забрать афишу <Arrow angle={45}/></a>
      <button ref={toggle} className="menu" aria-expanded={menu} aria-controls="links" onClick={()=>setMenu(!menu)}>{menu?'Закрыть':'Меню'}</button>
    </header>
    <main onClick={()=>setMenu(false)}>
      <section id="about">
        <img className="hero-art" alt="Танцовщица в прыжке на фоне красного круга и обрывков нотной бумаги" fetchPriority="high" src="/assets/leap.webp"/>
        <div className="cover">
          <div className="headline">
            <h1><span>Я</span> Талантлив</h1>
            <p>XVI Межмуниципальный<br/>фестиваль творчества<br/>детей и молодёжи</p>
          </div>
          <div className="when">
            <div><b>26.01 – 06.02</b><span>Бологое, 2026</span></div>
            <a href="#directions" aria-label="К направлениям"><Arrow angle={90}/></a>
          </div>
        </div>
        <Tear/>
      </section>
      <section id="directions">
        <div className="section-title"><h2>Направления</h2><p>Семь афиш<br/>фестиваля</p></div>
        <div className="program">
          <div className="bill" id="posters">
            <div className="sheet" key={chosen.id}>
              <canvas ref={poster} width="1200" height="1600" role="img" aria-label={'Афиша «'+chosen.name+'»'}/>
            </div>
            <button disabled={busy} onClick={download}>{busy?'Печатаем…':'Скачать афишу'} <Arrow angle={90}/></button>
            {error&&<p role="alert">Не удалось сохранить файл. Попробуйте ещё раз.</p>}
          </div>
          <div className="choices">
            {directions.map((d,i)=><div className="choice" key={d.id}>
              <button aria-pressed={i===active} onClick={()=>setActive(i)}>
                <i>{d.id}</i><span>{d.name}</span><Arrow angle={active===i?90:-45}/>
              </button>
              {i===active&&<div className="excerpt">
                <p>{fragments[i]}</p>
                <a href="#posters">К афише <Arrow angle={90}/></a>
              </div>}
            </div>)}
          </div>
        </div>
      </section>
      <section id="schedule">
        <Tear/>
        <h2>Расписание</h2>
        <div className="calendar">
          <div><span>Приём заявок</span><b>до 22 января</b></div>
          <div><span>Конкурсные дни</span><b>26 января – 6 февраля</b></div>
          <div><span>Гала-концерт</span><b>13 февраля</b></div>
        </div>
        <p>Архив сезона 2026</p>
      </section>
      <section id="participants">
        <h2>Участникам</h2>
        <div>{faq.map(([q,a])=><details key={q}><summary>{q}<span aria-hidden="true">+</span></summary><p>{a}</p></details>)}
        <a className="source" href={info.announcementUrl} target="_blank" rel="noreferrer">Анонс администрации <Arrow angle={-45}/></a></div>
      </section>
    </main>
    <footer><Mark/><p>Неофициальная афиша фестиваля<br/>Дизайн <a href="https://krofn.ru">KROFN</a></p><a href="#top">Наверх <Arrow angle={-90}/></a></footer>
  </>
}