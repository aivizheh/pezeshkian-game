import '@fontsource-variable/vazirmatn'
import { createView } from './view'
import { Game, clamp, createKeyPicker, keySpots, type State, type Cue } from './sim'
import { Sound } from './audio'
import { $, fa, load, save, ui, touch } from './ui'

async function boot() {
  const canvas = $<HTMLCanvasElement>('world')
  const prefs = load(),
    screen = ui(prefs),
    sound = new Sound()
  await document.fonts.load('900 24px "Vazirmatn Variable"', 'خانه')
  const view = await createView(canvas, prefs.high)
  const resize = () => view.resize(prefs.high)
  window.addEventListener('resize', resize)
  resize()
  const cue = (id: Cue) => sound.cue(id, sim)
  // Retries and menu visits keep the last drawn location, even when a
  // round ends before ignition. Settings storage also covers a page reload.
  const nextSpot = createKeyPicker(undefined, prefs.lastKey)
  let pickKey = () => {
    const spot = nextSpot()
    prefs.lastKey = spot.id
    save(prefs)
    return spot
  }
  const newRound = (): Game => new Game(cue, () => pickKey())
  let sim: Game = newRound(),
    lastState: State | '' = '',
    locked = false,
    useMouse = !touch,
    freeze = false
  const keys = new Set<string>(),
    stick = $('stick'),
    thumb = stick.firstElementChild as HTMLElement
  let dragging = -1,
    joystick = -1,
    sprint = -1,
    px = 0,
    py = 0,
    ax = 0,
    az = 0
  function resetStick() {
    ax = az = 0
    joystick = -1
    thumb.style.transform = ''
  }
  function release() {
    keys.clear()
    resetStick()
    sprint = dragging = -1
    if (document.pointerLockElement) document.exitPointerLock()
    locked = false
  }
  const volume = () => {
    sound.mix(prefs)
    screen.audioIcon()
  }
  function unlock() {
    sound.enable()
    volume()
  }
  function lockHint() {
    if (sim.inControl && useMouse && !document.pointerLockElement)
      sim.message('برای گرفتن ماوس کلیک کن یا برای نگاه کردن بکش')
  }
  function lock() {
    if (!useMouse || document.pointerLockElement || !sim.inControl) return
    if (!canvas.requestPointerLock) return lockHint()
    try {
      canvas.requestPointerLock()?.catch(lockHint)
    } catch {
      lockHint()
    }
  }
  document.addEventListener('pointerlockerror', lockHint)
  function sync() {
    if (lastState === sim.state) return
    const last = lastState
    lastState = sim.state
    const s = sim.state
    if (!sim.inControl) release()
    if (s === 'epilogue' && last === 'playing') {
      prefs.best = [...prefs.best, sim.time].sort((a, b) => a - b).slice(0, 5)
      save(prefs)
    }
    screen.show(['paused', 'cold', 'win', 'lost'].includes(s) ? s : '', sim)
    if (s === 'paused') sound.pause()
  }
  function begin(go = true) {
    sound.clear()
    release()
    sim = newRound()
    elapsed = 0
    prev = performance.now()
    fromX = sim.player.x
    fromZ = sim.player.z
    lastState = ''
    if (go) {
      sim.state = 'playing'
      unlock()
      lock()
    }
    sync()
  }
  function pause() {
    if (sim.inControl) {
      sim.state = 'paused'
      sync()
    }
  }
  function resume() {
    if (sim.state !== 'paused') return
    unlock()
    prev = performance.now()
    sim.state = sim.outsideStory ? 'epilogue' : 'playing'
    sync()
    lock()
  }
  function back() {
    if (sim.state === 'win' || sim.state === 'cold' || sim.state === 'lost') begin(false)
    else if (screen.panel === 'paused') resume()
    else if (screen.panel) screen.show(sim.state === 'paused' ? 'paused' : '', sim)
    else pause()
  }
  document.addEventListener('pointerlockchange', () => {
    const was = locked
    locked = document.pointerLockElement === canvas
    if (locked) {
      dragging = -1
      if (!sim.inControl) release()
    } else if (was) pause()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pause()
      sound.pause()
    }
  })
  window.addEventListener('blur', pause)
  const sensitivity = () => (0.00235 * prefs.sensitivity) / 100
  const maxPitch = (85 * Math.PI) / 180
  function look(x: number, y: number) {
    if (!sim.inControl || sim.hidden) return
    if (!Number.isFinite(x + y)) return
    // YXZ camera faces local -Z. Positive Y rotation turns left.
    sim.player.yaw -= x
    sim.player.pitch = clamp(sim.player.pitch - y, -maxPitch, maxPitch)
  }
  document.addEventListener('mousemove', (e) => {
    if (locked && document.pointerLockElement === canvas)
      look(e.movementX * sensitivity(), e.movementY * sensitivity())
  })
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape') {
      // Browsers can release pointer lock before delivering Escape.
      if (!e.repeat && screen.panel !== 'paused') back()
      return
    }
    if (!sim.inControl || e.metaKey || e.ctrlKey || e.repeat) return
    if (e.code.startsWith('Arrow')) e.preventDefault()
    keys.add(e.code)
    if (e.code === 'KeyE') {
      sim.interact()
      sync()
    }
  })
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  const dragStick = (e: PointerEvent) => {
    const b = stick.getBoundingClientRect()
    let x = (e.clientX - b.x - b.width / 2) / (b.width * 0.32),
      z = (e.clientY - b.y - b.height / 2) / (b.height * 0.32)
    const n = Math.max(Math.hypot(x, z), 1)
    ax = x / n
    az = z / n
    thumb.style.transform = 'translate(' + ax * b.width * 0.27 + 'px,' + az * b.width * 0.27 + 'px)'
  }
  function onDown(el: HTMLElement, fn: (e: PointerEvent) => void) {
    el.addEventListener('pointerdown', (e) => {
      if (!sim.inControl) return
      if (el === canvas && e.pointerType === 'mouse' && locked) return
      el.setPointerCapture(e.pointerId)
      fn(e)
    })
  }
  onDown(canvas, (e) => {
    if (dragging === -1) {
      dragging = e.pointerId
      px = e.clientX
      py = e.clientY
    }
  })
  onDown(stick, (e) => {
    joystick = e.pointerId
    dragStick(e)
  })
  onDown($('sprint'), (e) => (sprint = e.pointerId))
  onDown($('use'), () => {
    sim.interact()
    sync()
  })
  document.addEventListener('pointermove', (e) => {
    if (e.pointerId === joystick) dragStick(e)
    if (e.pointerId === dragging && !locked) {
      const f = e.pointerType === 'mouse' ? sensitivity() : 2.55 / Math.min(innerHeight, innerWidth)
      look((e.clientX - px) * f, (e.clientY - py) * f)
      px = e.clientX
      py = e.clientY
    }
  })
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
    document.addEventListener(name, (event) => {
      const id = (event as PointerEvent).pointerId
      if (joystick === id) resetStick()
      if (sprint === id) sprint = -1
      if (dragging === id) dragging = -1
    })
  document.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-do]')
    const type = (e as PointerEvent).pointerType
    if (!btn) {
      if (e.target === canvas && type === 'mouse' && !locked) {
        useMouse = true
        lock()
      }
      return
    }
    if (type) useMouse = type === 'mouse'
    const action = btn.dataset.do!
    if (sim.state !== 'paused' && !['start', 'retry', 'home', 'pause'].includes(action)) {
      unlock()
      if (action !== 'audio') sound.cue('click', sim)
    }
    switch (action) {
      case 'start':
      case 'retry':
        begin()
        break
      case 'pause':
        pause()
        break
      case 'revisit':
        if (sim.state === 'win' && sim.outsideStory) {
          sound.clear()
          sim.revisit()
          fromX = sim.player.x
          fromZ = sim.player.z
          sync()
          lock()
        }
        break
      case 'resume':
        resume()
        break
      case 'home':
        begin(false)
        break
      case 'back':
        back()
        break
      case 'audio':
        prefs.muted = !prefs.muted
        if (prefs.volume === 0) {
          prefs.muted = false
          prefs.volume = 65
          if ($('volume')) $<HTMLInputElement>('volume').value = '65'
        }
        save(prefs)
        volume()
        break
      case 'full':
        if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
        else void document.documentElement.requestFullscreen().catch(() => {})
        break
      case 'high':
      case 'low':
        prefs.high = action === 'high'
        save(prefs)
        resize()
        screen.show('settings', sim)
        break
      default:
        screen.show(action, sim)
    }
  })
  document.addEventListener('input', (e) => {
    if (e.target === $('sensitivity')) {
      prefs.sensitivity = +$<HTMLInputElement>('sensitivity').value
      $('sensitivity-value').textContent = fa(prefs.sensitivity) + '٪'
      save(prefs)
      return
    }
    if (!(e.target instanceof HTMLInputElement)) return
    const id = e.target.id
    if (id !== 'volume' && id !== 'music' && id !== 'effects' && id !== 'dialogue') return
    prefs[id] = e.target.valueAsNumber
    if (id === 'volume') prefs.muted = false
    volume()
    save(prefs)
  })
  const input = { x: 0, z: 0, sprint: false }
  const fixed = 1 / 60
  let fromX = sim.player.x,
    fromZ = sim.player.z,
    elapsed = 0,
    prev = performance.now(),
    frames = 0,
    sum = 0,
    fps = 0
  const qa = import.meta.env.DEV || new URLSearchParams(location.search).has('qa')
  function update(dt: number) {
    if (!freeze) {
      input.x = +keys.has('KeyD') - +keys.has('KeyA') + ax
      input.z = +keys.has('KeyS') - +keys.has('KeyW') + az
      input.sprint = keys.has('ShiftLeft') || keys.has('ShiftRight') || sprint !== -1
      if (sim.inControl || sim.state === 'caught') elapsed += dt
      while (elapsed >= fixed) {
        fromX = sim.player.x
        fromZ = sim.player.z
        look(
          (+keys.has('ArrowRight') - +keys.has('ArrowLeft')) * fixed * 2.35,
          (+keys.has('ArrowDown') - +keys.has('ArrowUp')) * fixed * 1.6,
        )
        sim.tick(fixed, input)
        elapsed -= fixed
      }
      sync()
      sound.update(sim, dt)
    }
    screen.update(sim)
    // Only interpolate translation. Apply mouse rotation on the very next render.
    const blend = elapsed / fixed
    view.draw(
      sim,
      freeze || sim.state === 'paused' ? 0 : dt,
      fromX + (sim.player.x - fromX) * blend,
      fromZ + (sim.player.z - fromZ) * blend,
    )
    if (qa) {
      const r = view.renderer.info
      Object.assign(window, {
        __THREE_GAME_DIAGNOSTICS__: {
          renderer: { ...r.render, ...r.memory },
          fps,
          state: sim.state,
          time: sim.time,
          player: sim.player,
          camera: {
            x: view.camera.position.x,
            y: view.camera.position.y,
            z: view.camera.position.z,
            yaw: view.camera.rotation.y,
            pitch: view.camera.rotation.x,
            roll: view.camera.rotation.z,
          },
          locked,
          sensitivity: prefs.sensitivity,
          sprinting: sim.sprinting,
          enemy: sim.enemy,
          enemyVisible: view.inspector.visible,
          rig: view.sampleRig(),
          heated: sim.heated,
          entering: sim.entering,
          graceRemaining: sim.graceRemaining,
          doorTravel: sim.doorTravel,
          mode: sim.mode,
          inspector: {
            age: sim.inspector.age,
            sight: sim.inspector.visible,
            goal: sim.target,
            memory: sim.lastKnown,
            waypoint: sim.inspector.waypoint,
            subtitle: sim.talkTime > 0 ? sim.dialogue : '',
          },
          temp: sim.temp,
          stamina: sim.stamina,
          hidden: sim.hidden,
          near: sim.near,
          open: sim.open,
          taken: [...sim.taken],
          keyAvailable: sim.keyAvailable,
          keySpot: sim.keySpot,
          keyPose: view.keyPose(),
          keyIds: view.keyIds(),
          canEscape: sim.canEscape,
          heater: sim.heater,
          catchTime: sim.catchTime,
          epilogueTime: sim.epilogueTime,
          noticed: sim.noticed,
          canEnd: sim.canEnd,
          closing: sim.closing,
          audio: sound.diagnostics(),
          touch,
          quality: prefs.high ? 'high' : 'low',
        },
      })
    }
  }
  function frame(now: number) {
    const dt = Math.max(0, (now - prev) / 1000)
    prev = now
    sum += dt
    frames++
    if (sum >= 1) {
      fps = Math.round(frames / sum)
      sum = frames = 0
    }
    update(Math.min(dt, 0.1))
    requestAnimationFrame(frame)
  }
  if (qa) {
    Object.assign(window, {
      __THREE_GAME_TEST_HOOKS__: {
        inspectKey: () => view.inspectKey(sim),
        seed: (seed: number) => {
          pickKey = createKeyPicker(seed)
        },
        setPausedForScreenshot: (value: boolean) => {
          freeze = value
        },
        setState: (name: string) => {
          const angles: Record<string, [number, number]> = {
            'portrait-front': [0, 0.94],
            'portrait-quarter': [0.7, 1.18],
            'portrait-profile': [1.32, 1.62],
          }
          const keyView = keySpots.find((spot) => name === 'key-' + spot.id)
          const valid = [
            ...Object.keys(angles),
            'menu',
            'settings',
            'win',
            'alley',
            'vigil',
            'writing',
            'flag',
            'remnants',
            'lane-back',
            'dormant',
            'entry',
            'active-play',
            'chase',
            'caught',
            'fail',
            'kitchen',
            'kitchen-active',
            'locked-gate',
            'courtyard',
            'pause',
          ]
          if (!keyView && !valid.includes(name)) throw new Error('Unknown view')
          sound.clear()
          release()
          const endViews: Record<string, number[]> = {
            alley: [0, -10.94, 0, -0.08],
            vigil: [0.82, -14.79, -0.32, -0.235],
            writing: [-2.32, -14.87, 0, 0.015],
            flag: [3.17, -15.07, -0.23, 0.13],
            remnants: [-2.34, -12.49, 0, -0.81],
            'lane-back': [2.8, -15.75, 2.71, -0.055],
            win: [0, -10.94, 0, -0.08],
          }
          const yard = name === 'courtyard' || !!endViews[name]
          const fixedSpot = keyView ?? (yard || name === 'kitchen-active' ? keySpots[0] : null)
          sim = fixedSpot ? new Game(cue, () => fixedSpot) : newRound()
          lastState = ''
          elapsed = 0
          if (name !== 'menu' && name !== 'settings') sim.state = 'playing'
          const portrait = angles[name]
          if (portrait || ['active-play', 'chase', 'caught', 'fail', 'entry'].includes(name)) {
            sim.interact()
            const steps =
              name === 'fail' || name === 'caught'
                ? 900
                : name === 'chase' || portrait
                  ? 302
                  : name === 'entry'
                    ? 234
                    : 64
            for (let i = 0; i < steps; i++) {
              sim.tick(1 / 60, { x: 0, z: 0, sprint: false })
              view.previewStep(sim, 1 / 60)
              // Use the encounter's actual outcome, independent of chase speed.
              if (name === 'fail' && sim.state === 'lost') break
              if (name === 'caught' && sim.catchTime >= 1.55) break
            }
            if (name === 'fail' && sim.state !== 'lost') throw Error('Capture did not reach defeat')
            if (name === 'caught' && sim.state !== 'caught') throw Error('Capture missed coat fitting')
            // Staged doorway inspection gets an unobstructed view down the entry lane.
            if (name === 'entry') Object.assign(sim.player, { x: 1.55, z: -1.12 })
            if (portrait) {
              const [offset, range] = portrait
              const yaw = sim.enemy.yaw + offset
              Object.assign(sim.player, {
                x: sim.enemy.x + range * Math.sin(yaw),
                z: sim.enemy.z + range * Math.cos(yaw),
                yaw,
                pitch: -0.06,
              })
            }
            if (name === 'chase' || name === 'entry') {
              sim.player.yaw = Math.atan2(sim.player.x - sim.enemy.x, sim.player.z - sim.enemy.z)
              sim.player.pitch = -0.112
            }
            if (name === 'active-play') {
              sim.player.yaw = -0.14
              sim.player.pitch = -0.29
            }
          }
          if (keyView) {
            sim.interact()
            const d = keyView.id === 'sofa' ? 0.75 : 1.1
            Object.assign(sim.player, {
              x: keyView.x + d * Math.sin(keyView.yaw),
              z: keyView.z + d * Math.cos(keyView.yaw),
              yaw: keyView.yaw,
              pitch: Math.atan2(keyView.y - 1.585, d),
            })
            for (let i = 0; i < 29; i++) sim.tick(1 / 60, { x: 0, z: 0, sprint: false })
          }
          if (name === 'kitchen-active' || yard) sim.interact()
          if (name === 'kitchen' || name === 'kitchen-active') {
            Object.assign(sim.player, { x: 6.42, z: -0.91, yaw: -0.61, pitch: -0.177 })
          }
          if (name === 'locked-gate') Object.assign(sim.player, { x: -3.67, z: -8.92, yaw: 0, pitch: 0 })
          if (yard) {
            Object.assign(sim.player, { x: 8.35, z: -2.14, yaw: 0 })
            sim.interact()
            Object.assign(sim.player, { x: 2.05, z: -3, yaw: 0 })
            sim.interact()
            sim.doorTravel[0] = 1
            Object.assign(sim.player, { x: 1.75, z: -4.74, yaw: 0.7, pitch: -0.072 })
            if (endViews[name]) {
              Object.assign(sim.player, { x: -3.67, z: -8.92, yaw: 0, pitch: 0 })
              sim.interact()
              if (sim.state !== 'epilogue') throw Error('Gate did not unlock')
              const [x, z, yaw, pitch] = endViews[name]
              Object.assign(sim.player, { x, z, yaw, pitch })
              for (let i = 0; i < (name === 'win' ? 5405 : 334); i++)
                sim.tick(1 / 60, { x: 0, z: 0, sprint: false })
            }
          }
          fromX = sim.player.x
          fromZ = sim.player.z
          if (name === 'pause') sim.state = 'paused'
          sync()
          if (name === 'settings') screen.show(name, sim)
          screen.update(sim)
          view.draw(sim, name === 'win' ? 2 : sim.inspectorPresent && sim.inControl ? 0 : 0.22)
          return { state: name }
        },
      },
    })
  }
  update(0.016)
  $('loading').remove()
  requestAnimationFrame(frame)
}
boot().catch((err) => {
  console.error(err)
  $('loading').textContent = 'بارگذاری انجام نشد. مرورگر دارای WebGL 2 لازم است.'
})
