import { useEffect, useRef, useState } from 'react'
import { directions, officialFestivalInfo as info } from './data/festival'
import { acts, letters, printPoster, render } from './art'
import '@fontsource-variable/unbounded'

const faq=[
  ['Кто мог участвовать?', 'Все желающие от четырёх лет. Можно было выступить самостоятельно, с коллективом или всей семьёй.'],
  ['Нужно было приезжать в Бологое?', 'Фестиваль проходил очно и дистанционно. Условия для каждого формата определяло положение фестиваля.'],
  ['Почему на афише семь направлений?', 'В программе было 12 номинаций. Для этой серии афиш мы объединили близкие жанры в семь направлений.'],
  ['Можно ли подать заявку?', 'Приём заявок на XVI фестиваль завершился 22 января 2026 года. Здесь сохранена программа прошедшего сезона.']
]
function Title(){
  return <svg viewBox="0 0 1050 160" preserveAspectRatio="none" aria-hidden="true">
    {letters.map(({path,x})=><path key={x} transform={'translate('+x+' 0)'} d={path} fillRule="evenodd"/>)}
  </svg>
}
function Arrow({angle=0}){
  return <svg className="arrow" style={{transform:'rotate('+angle+'deg)'}} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M2 12H21M12 3L21 12L12 21"/></svg>
}
function Brand(){
  return <a className="brand" href="#top" aria-label="Я талантлив, к началу">
    <svg viewBox="-25 -25 50 50" aria-hidden="true">{Array.from({length:12},(_,i)=><path d="M-3 -24H3L2 0H-2Z" key={i} transform={'rotate('+i*30+')'}/>)}</svg>
    <span>Я талантлив</span>
  </a>
}
let latest: {index:number, canvas:HTMLCanvasElement} | undefined
function Sculpture({index}:{index:number}){
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const canvas=ref.current!
    if(latest?.index===index){
      canvas.width=canvas.height=latest.canvas.width
      canvas.getContext('2d')?.drawImage(latest.canvas,0,0)
    }else{
      render(canvas,index,Math.min(1100,Math.max(720,Math.round(canvas.clientWidth*window.devicePixelRatio))))
      latest={index,canvas}
    }
  },[index])
  return <canvas aria-hidden="true" ref={ref} key={index}/>
}
export default function App(){
  const [index,select]=useState(0)
  const [open,toggle]=useState(false)
  const menu=useRef<HTMLButtonElement>(null)
  const start=useRef(0)
  const shift=(n:number)=>select(i=>(i+7+n)%7)
  const download=()=>printPoster(index)
  return <>
    <header id="top" onKeyDown={e=>{if(e.key==='Escape'){toggle(false);menu.current?.focus()}}}>
      <Brand/>
      <nav id="links" className={open?'show':''} onClick={()=>toggle(false)}>
        <a href="#directions">Направления</a><a href="#schedule">Даты</a><a href="#participants">Участникам</a>
      </nav>
      <a className="official" href={info.announcementUrl} target="_blank" rel="noreferrer">Анонс фестиваля <Arrow angle={-45}/></a>
      <button ref={menu} className="menu" aria-controls="links" aria-expanded={open} onClick={()=>toggle(!open)}>{open?'Закрыть':'Меню'}</button>
    </header>
    <main onClick={()=>toggle(false)}>
      <section id="about" className="poster">
        <div className="stage">
          <div className="intro"><p>XVI Межмуниципальный<br/>фестиваль творчества</p><p>Бологое<br/>26.01 - 06.02.2026</p></div>
          <div className="sculpture" onTouchStart={e=>start.current=e.touches[0].clientX} onTouchEnd={e=>{
            const dx=e.changedTouches[0].clientX-start.current
            if(Math.abs(dx)>50)shift(dx<0?1:-1)
          }} onPointerMove={e=>{
            if(e.pointerType!=='mouse')return
            const r=e.currentTarget.getBoundingClientRect()
            e.currentTarget.style.setProperty('--tilt',((e.clientX-r.left)/r.width-.5)*15+'deg')
          }} onPointerLeave={e=>e.currentTarget.style.removeProperty('--tilt')}>
            <Sculpture index={index}/>
          </div>
          <div className="controls">
            <div aria-live="polite" aria-atomic="true"><small>Афиша 0{index+1} / 07</small><strong>{acts[index][0]}</strong></div>
            <div className="arrows"><button aria-label="Предыдущая афиша" onClick={()=>shift(-1)}><Arrow angle={180}/></button><button aria-label="Следующая афиша" onClick={()=>shift(1)}><Arrow/></button></div>
          </div>
        </div>
        <h1 aria-label="Я талантлив"><Title/></h1>
        <div className="base"><a href="#directions"><Arrow angle={90}/>Программа</a><span>Архив фестиваля</span><button onClick={download}>Скачать афишу<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M10 1V13M4 7L10 13L16 7M2 13V18H18V13"/></svg></button></div>
      </section>
      <section id="directions" className="program">
        <h2>Направления</h2>
        <div className="spread">
          <div className="print">
            <Sculpture index={index}/>
            <div aria-live="polite"><small>0{index+1} / 07</small><p>{directions[index].note}</p></div>
            <button onClick={download}>Скачать PNG <Arrow angle={45}/></button>
          </div>
          <div className="list">
            {directions.map((d,i)=><button key={d.id} aria-pressed={i===index} onClick={()=>{
                select(i)
                const preview=document.querySelector('.print')
                if(preview && preview.getBoundingClientRect().top<0 && window.matchMedia('(max-width:700px)').matches)preview.scrollIntoView({block:'start'})
              }}>
              <small>{d.id}</small><span>{d.name}</span><svg width="35" height="35" viewBox="-20 -20 40 40" aria-hidden="true">
                {Array.from({length:i+3},(_,k)=><ellipse key={k} rx="5" ry="11" cy="-8" transform={'rotate('+k*360/(i+3)+')'} fill={acts[i][1]}/>)}
              </svg>
            </button>)}
          </div>
        </div>
      </section>
      <section id="schedule" className="dates">
        <h2>Даты фестиваля</h2>
        <div><p>До 22 января</p><span>Приём заявок</span></div>
        <div><p>26 января - 6 февраля</p><span>Конкурсные дни</span></div>
        <div><p>13 февраля</p><span>Гала-концерт</span></div>
      </section>
      <section id="participants">
        <h2>Участникам</h2>
        {faq.map(([q,a])=><details key={q}><summary>{q}<span aria-hidden="true"/></summary><p>{a}</p></details>)}
        <a className="source" href={info.announcementUrl} target="_blank" rel="noreferrer">Анонс на сайте администрации <Arrow angle={-45}/></a>
      </section>
    </main>
    <footer><Title/><div><a href="https://krofn.ru">Дизайн KROFN <Arrow angle={-45}/></a><span>Неофициальная афиша · 2026</span><a href="#top">Наверх <Arrow angle={-90}/></a></div></footer>
  </>
}