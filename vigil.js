(() => {
  const hero = document.querySelector('.memorial')
  const gallery = hero.querySelector('.vigil')
  const scene = gallery.querySelector('.station-scene')
  const frames = [...gallery.querySelectorAll('.frames img')]
  const dots = [...gallery.querySelectorAll('.dot')]
  const toggle = gallery.querySelector('.playback')
  const caption = gallery.querySelector('.place')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const card = hero.querySelector('.winter-card')
  let playing = !motion.matches && !navigator.connection?.saveData
  let current = 0, requested = 0, timer, revision = 0
  let visible = true

  function load(i) {
    const frame = frames[i]
    if (!frame.hasAttribute('src')) frame.src = frame.dataset.src
    return frame
  }
  function updateControls() {
    clearTimeout(timer)
    toggle.classList.toggle('paused', !playing)
    toggle.setAttribute('aria-label', playing ? toggle.dataset.pause : toggle.dataset.play)
    caption.setAttribute('aria-live', playing ? 'off' : 'polite')
  }
  function schedule() {
    updateControls()
    if (playing && visible && !document.hidden && !card.open) {
      load((current + 1) % frames.length)
      timer = setTimeout(() => show(current + 1), 7000)
    }
  }
  let captionFade
  function updateCaption(city, station) {
    const name = caption.querySelector('b')
    const date = caption.querySelector('time')
    const replace = () => {
      name.textContent = city
      date.hidden = station
    }
    const opacity = getComputedStyle(caption).opacity
    captionFade?.cancel()
    if (motion.matches || !caption.animate || name.textContent === city) {
      replace()
      return
    }
    captionFade = caption.animate({opacity: [opacity, 0]}, {duration: 400, easing: 'ease-in'})
    captionFade.onfinish = () => {
      replace()
      captionFade = caption.animate({opacity: [0, 1]}, {duration: 700, easing: 'ease-out'})
    }
  }
  async function show(index, manual = false) {
    const id = ++revision
    requested = (index + frames.length) % frames.length
    if (manual) playing = false
    updateControls()
    for (let n = 0; n < frames.length; n++) {
      const i = (requested + n) % frames.length
      const frame = load(i)
      try { await frame.decode() } catch {
        if (id !== revision) return
        continue
      }
      if (id !== revision) return
      current = requested = i
      frames.forEach((image, j) => {
        image.classList.toggle('showing', j === i)
        image.setAttribute('aria-hidden', String(j !== i))
        dots[j].setAttribute('aria-pressed', String(j === i))
      })
      const station = frame.classList.contains('holiday-photo')
      scene.classList.toggle('active', station)
      updateCaption(frame.dataset.city, station)
      break
    }
    schedule()
  }
  dots.forEach(dot => dot.onclick = () => show(dots.indexOf(dot), true))
  gallery.querySelector('.back').onclick = () => show(requested - 1, true)
  gallery.querySelector('.forward').onclick = () => show(requested + 1, true)
  toggle.onclick = () => { playing = !playing; schedule() }
  gallery.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      show(requested + (e.key === 'ArrowRight' ? 1 : -1), true)
    }
  })
  let start
  gallery.addEventListener('touchstart', e => {
    start = e.touches.length === 1 && !e.target.closest('button') ? e.touches[0] : null
  }, {passive:true})
  gallery.addEventListener('touchcancel', () => start = null)
  gallery.addEventListener('touchend', e => {
    if (!start) return
    const dx = e.changedTouches[0].clientX - start.clientX
    const dy = e.changedTouches[0].clientY - start.clientY
    start = null
    if (Math.abs(dx) > Math.max(40, Math.abs(dy) * 1.5)) show(requested + (dx < 0 ? 1 : -1), true)
  }, {passive:true})
  motion.addEventListener('change', e => { if (e.matches) { playing = false; schedule() } })
  document.addEventListener('visibilitychange', schedule)
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      schedule()
    }).observe(gallery)
  }
  const winter = hero.querySelector('.winter-link')
  const until = Date.parse('2027-01-16T00:00:00-05:00')
  function season() {
    const remaining = until - Date.now()
    winter.hidden = remaining <= 0
    if (!winter.hidden) {
      setTimeout(season, Math.min(remaining, 2147483647))
    } else if (frames[0].classList.contains('holiday-photo')) {
      if (card.open) card.close()
      scene.remove()
      frames.shift()
      dots.shift().remove()
      dots.forEach((dot, i) => {
        dot.setAttribute('aria-label', (i + 1) + ' / ' + frames.length + ' · ' + frames[i].dataset.city)
      })
      current = Math.max(0, current - 1)
      show(current)
    }
  }
  winter.onclick = () => {
    const poster = card.querySelector('img')
    poster.src = poster.dataset.src
    card.showModal()
    schedule()
  }
  card.onclick = e => { if (e.target === card || e.target.closest('button')) card.close() }
  card.onclose = schedule
  window.addEventListener('pageshow', e => { if (e.persisted && Date.now() >= until) season() })
  season()
  if (winter.hidden) return
  if (frames[0].complete && !frames[0].naturalWidth) show(1)
  else {
    frames[0].addEventListener('error', () => show(1), {once:true})
    schedule()
  }
})()
