import { Game, clamp } from './sim'
import './ui.css'

const paths = {
  play: '<path fill="currentColor" d="M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z"/>',
  book: '<path d="M12 6Q8 3 2 5V20Q8 18 12 21Q16 18 22 20V5Q16 3 12 6V21"/><path d="M5 9L9 10M5 13L9 14M19 9L15 10M19 13L15 14"/>',
  settings:
    '<circle cx="12" cy="12" r="3.3"/><path d="M10 2H14L15 5L17 6L20 5.5L22 9L20 11V13L22 15L20 18.5L17 18L15 19L14 22H10L9 19L7 18L4 18.5L2 15L4 13V11L2 9L4 5.5L7 6L9 5Z"/>',
  cup: '<path d="M6 3H18V8C18 17 6 17 6 8ZM6 5H2Q2 12 7 11M18 5H22Q22 12 17 11M12 15V20M7 21H17"/>',
  audio: '<path d="M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18"/>',
  mute: '<path d="M3 9H7L12 5V19L7 15H3ZM16 10L21 15M21 10L16 15"/>',
  full: '<path d="M3 9V3H9M15 3H21V9M21 15V21H15M3 15V21H9"/>',
  snow: '<path d="M12 1V23M2.5 6.5L21.5 17.5M2.5 17.5L21.5 6.5M9 3L12 6L15 3M9 21L12 18L15 21M3 10L7 9L6 5M21 14L17 15L18 19M3 14L7 15L6 19M21 10L17 9L18 5"/>',
  time: '<circle cx="12" cy="13" r="8"/><path d="M12 9V13L15 15M10 2H14M12 2V5M18 7L20 5"/>',
  temp: '<path d="M9 13V5A3 3 0 0 1 15 5V13A5 5 0 1 1 9 13ZM12 10V18M18 5H21M18 9H20"/><circle cx="12" cy="17" r="1.25" fill="currentColor"/>',
  bolt: '<path d="M14 2L4 14H11L10 22L20 10H13Z"/>',
  pause: '<path stroke-width="4" d="M8 5V19M16 5V19"/>',
  key: '<circle cx="16" cy="8" r="5"/><path d="M12.5 11.5L3 21M5 19L8 22M8 16L10 18"/>',
  exit: '<path d="M11 3H4V21H11M8 12H22M16 6L22 12L16 18"/>',
  arrow: '<path d="M4 12H20M14 6L20 12L14 18"/>',
  hand: '<path d="M8 13V5A1.5 1.5 0 1 1 11 5V11V3A1.5 1.5 0 1 1 14 3V11V5A1.5 1.5 0 1 1 17 5V12V8A1.5 1.5 0 1 1 20 8V15Q20 22 14 22H12Q9 22 7 19L3 13Q2 10 5 11Z"/>',
  run: '<circle cx="16" cy="4" r="2"/><path d="M4 11L7 7L13 8L17 13L21 12M13 8L10 14L15 17L14 22M10 14L7 18L2 17"/>',
  coat: '<path d="M9 3L12 5L15 3L20 6L23 16L19 18L17 11V21H7V11L5 18L1 16L4 6ZM12 5V21"/>',
  retry: '<path d="M3 12A9 9 0 1 1 6 19M3 4V12H10"/>',
  home: '<path d="M2 11L12 3L22 11M5 9V21H19V9M10 21V15H14V21"/>',
}
export function icon(name: keyof typeof paths) {
  return (
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    paths[name] +
    '</svg>'
  )
}
export const fa = (s: number | string) => String(s).replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d])
function timer(t: number, extra = false) {
  return fa(
    Math.floor(t / 60)
      .toString()
      .padStart(2, '0') +
      ':' +
      Math.floor(t % 60)
        .toString()
        .padStart(2, '0') +
      (extra ? '.' + Math.floor((t % 1) * 10) : ''),
  )
}
export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
function button(id: string, name: string, img: keyof typeof paths, cls = 'choice') {
  return (
    '<button class="' + cls + '" data-do="' + id + '">' + icon(img) + '<span>' + name + '</span></button>'
  )
}
function symbol(id: string, name: string, img: keyof typeof paths) {
  return (
    '<button class="symbol" aria-label="' +
    name +
    '" title="' +
    name +
    '" data-do="' +
    id +
    '">' +
    icon(img) +
    '</button>'
  )
}
export const touch = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0
const channels = [
  ['volume', 'صدای اصلی'],
  ['music', 'موسیقی'],
  ['effects', 'جلوه‌های صوتی'],
  ['dialogue', 'دیالوگ‌ها'],
] as const
type Settings = {
  sensitivity: number
  volume: number
  music: number
  effects: number
  dialogue: number
  high: boolean
  muted: boolean
  best: number[]
  lastKey?: string
}
export function load() {
  const base: Settings = {
    sensitivity: 100,
    volume: 65,
    music: 65,
    effects: 85,
    dialogue: 80,
    muted: false,
    high: !touch,
    best: [],
  }
  try {
    const stored = { ...base, ...JSON.parse(localStorage.getItem('jacket.snow.v1') || '{}') } as Settings
    for (const [id] of channels) {
      stored[id] = Number.isFinite(stored[id]) ? clamp(Math.round(stored[id]), 0, 100) : base[id]
    }
    if (typeof stored.muted !== 'boolean') stored.muted = base.muted
    if (typeof stored.high !== 'boolean') stored.high = base.high
    if (!Array.isArray(stored.best)) stored.best = []
    stored.sensitivity = Number.isFinite(stored.sensitivity)
      ? clamp(stored.sensitivity, 25, 250)
      : base.sensitivity
    return stored
  } catch {
    return base
  }
}
export const save = (data: Settings) => {
  try {
    localStorage.setItem('jacket.snow.v1', JSON.stringify(data))
  } catch {}
}
export function ui(prefs: Settings) {
  const root = $('ui')
  root.classList.toggle('touch', touch)
  root.innerHTML = `
 <div id="grain"></div><div id="edge"></div><div id="ice"></div><div id="threat"></div><div id="slats" hidden></div>
 <div id="hud" hidden>
  <div class="status">
   <div class="vital cold">${icon('temp')}<div><div class="small">دمای بدن<b dir="ltr" id="degrees"></b></div><i><em id="warmth"></em></i></div></div>
   <div class="vital energy">${icon('bolt')}<div><div class="small">توان دویدن</div><i><em id="energy"></em></i></div></div>
   <div class="time">${icon('time')}<b dir="ltr" id="clock"></b><span id="insulated">${icon('coat')}<b></b></span><span id="haskey">${icon('key')}</span></div>
  </div>
  <div class="task">${symbol('pause', 'توقف', 'pause')}<div id="objective" role="status"></div></div>
  <div id="alert">بازرس دنبالت است!</div>
  <div id="reticle"></div><div id="action"></div>
  <div id="hint"></div>
  <div id="mobile"><div id="stick" aria-label="حرکت"><i></i></div><button id="sprint" aria-label="دویدن">${icon('run')}</button><button id="use" aria-label="تعامل">${icon('hand')}</button></div>
 </div>
 <div id="subtitle" role="status" aria-atomic="true"></div>
 <div id="main">
   <div class="quick">${symbol('audio', 'صدا', prefs.muted ? 'mute' : 'audio')}${document.fullscreenEnabled ? symbol('full', 'تمام‌صفحه', 'full') : ''}</div>
   <section id="title">
    <div class="logo"><h1><span>فرار از</span><strong>پزشکیان</strong></h1>
     <div class="latin" dir="ltr">JACKET <small>OR</small> RUN</div></div>
    <nav>
     ${button('start', 'شروع بازی', 'play', 'primary')}
     ${button('guide', 'راهنمای بازی', 'book')}
     ${button('settings', 'تنظیمات', 'settings')}
     ${button('scores', 'رکوردها', 'cup')}
    </nav>
   </section>
   <footer>${icon('snow')} این بازی طنز و خیالی است. همهٔ دیالوگ‌ها ساختگی‌اند.</footer>
 </div>
 <div id="crossing" hidden></div>
 <div id="overlay" hidden><section id="panel" role="dialog" aria-modal="true" aria-labelledby="panel-title"></section></div>`
  let panel = ''
  const main = $('main'),
    hud = $('hud'),
    overlay = $('overlay')
  function range(id: (typeof channels)[number][0] | 'sensitivity', label: string) {
    const limits = id === 'sensitivity' ? 'min="25" max="250" step="5"' : 'min="0" max="100" step="1"'
    return `<div class="setting slider">
      <label for="${id}">${label}</label>
      <input id="${id}" dir="ltr" type="range" ${limits} value="${prefs[id]}">
      <output dir="ltr" id="${id}-value" for="${id}">${fa(prefs[id])}٪</output>
    </div>`
  }
  function audioIcon() {
    const silent = prefs.muted || !prefs.volume
    const action = silent ? 'وصل صدا' : 'قطع صدا'
    document.querySelectorAll<HTMLButtonElement>('[data-do="audio"]').forEach((a) => {
      a.title = action
      a.setAttribute('aria-label', action)
      a.setAttribute('aria-pressed', String(silent))
      const label = a.querySelector('span')
      if (label) label.textContent = action
      const glyph = silent ? 'mute' : 'audio'
      if (a.dataset.glyph !== glyph) {
        a.querySelector('svg')!.outerHTML = icon(glyph)
        a.dataset.glyph = glyph
      }
    })
    if (panel === 'settings') {
      for (const [id] of channels) {
        $<HTMLInputElement>(id).value = String(prefs[id])
        $(id + '-value').textContent = fa(prefs[id]) + '٪'
      }
    }
  }
  audioIcon()
  function show(name: string, g: Game) {
    panel = name
    overlay.dataset.panel = name
    overlay.classList.toggle('fitted', name === 'lost')
    overlay.hidden = !name
    main.hidden = g.state !== 'menu' || !!name
    hud.hidden = !g.inControl
    hud.classList.toggle('outside', g.outsideStory)
    if (!name) return
    let headline = '',
      text = '',
      actions = '',
      badge: keyof typeof paths = 'snow'
    const back = button('back', 'بازگشت', 'arrow', 'secondary')
    const home = button('home', 'منوی اصلی', 'home')
    if (name === 'guide') {
      badge = 'book'
      headline = 'راهنمای بازی'
      text = `<article><p>اول بخاری را روشن کن. جای کلید خروج در هر بازی عوض می‌شود. روی وسایل خانه دنبال برق کلید بگرد. کلید را بردار، درِ حیاط را باز کن و از درِ انتهای حیاط بیرون برو.</p>
   <p>بخاری گرمت می‌کند، اما بازرس را خبر می‌کند. چای بنوش، کاپشن پیدا کن یا در کمد پنهان شو. اگر دمای بدنت به ۳۲ درجه برسد، می‌بازی.</p>
   <p>${touch ? 'با دستهٔ سمت چپ حرکت کن. برای نگاه کردن، روی صفحه بکش. برای دویدن دکمهٔ دونده را نگه دار و برای تعامل روی دست بزن.' : 'با <kbd>WASD</kbd> حرکت کن و با ماوس اطراف را ببین. برای دویدن <kbd>Shift</kbd> را نگه دار. با <kbd>E</kbd> تعامل کن و با <kbd>Esc</kbd> بازی را متوقف کن.'}</p>
   <small>بازرس شخصیتی خیالی است. هیچ‌یک از دیالوگ‌ها نقل‌قول واقعی نیست.</small></article>`
      actions = back
    } else if (name === 'settings') {
      badge = 'settings'
      headline = 'تنظیمات'
      text = `<div class="mix" role="group" aria-label="تنظیم صدا">
        ${channels.map(([id, label]) => range(id, label)).join('')}
      </div>
      <div class="options">
        <div class="sound-mode">
          ${button('audio', 'قطع صدا', 'audio', 'sound-switch')}
          <small>زیرنویس دیالوگ‌های خیالی همیشه روشن است.</small>
        </div>
        <div class="setting">کیفیت تصویر<div class="seg" role="group" aria-label="کیفیت تصویر"><button data-do="high" aria-pressed="${prefs.high}">بالا</button><button data-do="low" aria-pressed="${!prefs.high}">سبک</button></div></div>
        ${range('sensitivity', 'حساسیت ماوس')}
      </div>`
      actions = back
    } else if (name === 'scores') {
      badge = 'cup'
      headline = 'سریع‌ترین فرارها'
      text = prefs.best.length
        ? prefs.best
            .map(
              (score, i) =>
                '<div class="record">' + fa(i + 1) + '<b dir="ltr">' + timer(score, true) + '</b></div>',
            )
            .join('')
        : 'هنوز از خانه فرار نکردی!'
      actions = back
    } else if (name === 'paused') {
      badge = 'pause'
      headline = 'توقف بازی'
      actions =
        button('resume', 'ادامهٔ بازی', 'play', 'primary') +
        button('settings', 'تنظیمات', 'settings') +
        button('retry', 'شروع دوباره', 'retry') +
        home
    } else if (name === 'win') {
      $('panel').innerHTML =
        `<h2 id="panel-title">تو فرار کردی...<br><span>اما همه نجات پیدا نکردن.</span></h2>
      <nav>${button('revisit', 'بازگشت به کوچه', 'arrow')}${button('retry', 'شروع دوباره', 'retry')}${home}</nav>`
      $('panel').scrollTop = 0
      return
    } else {
      const cold = name === 'cold'
      badge = cold ? 'snow' : 'coat'
      headline = cold ? 'یخ زدی!' : 'کاپشن اجباری شد!'
      const line = cold ? 'دفعهٔ بعد چای داغ رو فراموش نکن.' : 'بازرس حتی زیپ کاپشنت رو هم کشید بالا!'
      text = `<p>${line}</p><div class="result">
        <div>زمان بقا<b dir="ltr">${timer(g.time, true)}</b></div>
        ${prefs.best.length ? `<div>بهترین فرار<b dir="ltr">${timer(prefs.best[0], true)}</b></div>` : ''}
      </div>`
      actions = button('retry', 'دوباره بازی کن', 'retry', 'primary') + home
    }
    $('panel').innerHTML =
      '<h2 id="panel-title">' +
      icon(badge) +
      headline +
      '</h2><div class="detail">' +
      text +
      '</div><nav>' +
      actions +
      '</nav>'
    $('panel').scrollTop = 0
    if (name === 'settings') audioIcon()
  }
  const set = (id: string, v: string) => {
    const a = $(id)
    if (a.textContent !== v) a.textContent = v
  }
  let prompt = ''
  function update(g: Game) {
    const active = g.state === 'playing'
    $('slats').hidden = !g.hidden || !active
    set('subtitle', (active || g.state === 'caught') && g.talkTime > 0 ? '«' + g.dialogue + '»' : '')
    $('ice').style.opacity = active ? String(clamp((35.8 - g.temp) * 0.222, 0, 0.92)) : '0'
    $('threat').style.opacity =
      active && g.mode === 'CHASING' ? String(0.48 + 0.19 * Math.sin(g.time * 7)) : '0'
    const t = g.epilogueTime
    const veil = g.outsideStory && g.gatePose ? Math.min((t - 0.43) / 0.57, (2.18 - t) / 1.05) : 0
    const fade = clamp(Math.max(veil, g.closing), 0, 1)
    $('crossing').hidden = fade === 0
    if (fade > 0) $('crossing').style.opacity = String(fade)
    if (!g.inControl) return
    if (active) {
      set('degrees', fa(g.temp.toFixed(1)) + '°C')
      set('clock', timer(g.time))
      set('objective', g.objective)
      $('warmth').style.width = clamp((g.temp - 32) * 20, 0, 100) + '%'
      $('energy').style.width = g.stamina + '%'
      $('energy').style.opacity = g.fatigue ? '.38' : '1'
      $('alert').hidden = g.mode !== 'CHASING' || !!g.hidden
      $('insulated').hidden = !g.coats
      $('insulated').lastElementChild!.textContent = fa(g.coats)
      $('haskey').hidden = !g.key
      set('hint', g.hintTime > 0 ? g.hint : '')
    }
    const action = g.prompt
    if (action !== prompt) {
      prompt = action
      $('action').innerHTML = prompt ? (touch ? icon('hand') : '<kbd>E</kbd>') + prompt : ''
      $('use').classList.toggle('ready', !!prompt)
    }
  }
  return {
    show,
    update,
    get panel() {
      return panel
    },
    audioIcon,
  }
}
