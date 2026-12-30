(() => {
  const frame = document.querySelector('.vigil figure')
  const photos = [...frame.querySelectorAll('img')]
  const [back, toggle, next] = frame.querySelectorAll('button')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let playing = !motion.matches
  let current = 0
  let timer
  function schedule() {
    clearTimeout(timer)
    toggle.textContent = ''
    toggle.classList.toggle('playing', playing)
    toggle.setAttribute('aria-label', playing ? toggle.dataset.pause : toggle.dataset.play)
    if (playing && !document.hidden) timer = setTimeout(() => show(1), 6500)
  }
  function show(step) {
    for (let i = 1; i <= photos.length; i++) {
      const index = (current + step * i + photos.length) % photos.length
      const photo = photos[index]
      if (!photo.naturalWidth) continue
      photos[current].classList.remove('active')
      current = index
      photo.classList.add('active')
      frame.querySelector('output').textContent = photo.alt + ' · ' + (index + 1) + ' / ' + photos.length
      break
    }
    schedule()
  }
  back.onclick = () => show(-1)
  next.onclick = () => show(1)
  toggle.onclick = () => { playing = !playing; schedule() }
  document.addEventListener('visibilitychange', schedule)
  motion.onchange = () => { playing = !motion.matches; schedule() }
  schedule()
})()
