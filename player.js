// SPDX-License-Identifier: MIT
Object.assign(PetSprite.prototype, {
  clipSource(name) {
    return this.assetBase + encodeURIComponent(name) + (S.ANIMATION_EXT || '.webm')
  },

  // Chromium can report HAVE_ENOUGH_DATA for an invisible video one paint
  // before its composited texture is available. Keep the paused foreground
  // through that first paint, then mix premultiplied alpha in an isolated stage.
  bridgeFrames(old, el) {
    const stage = el.parentElement
    const isolation = stage.style.isolation
    stage.style.isolation = 'isolate'
    const upper = el === this.videoB ? el : old
    upper.style.mixBlendMode = 'plus-lighter'
    const set = t => {
      old.style.opacity = String(1 - t)
      el.style.opacity = String(t)
    }
    // Ask again after revealing the decoder: its earlier frame callback
    // may have run while opacity was still zero.
    let submitted = !el.requestVideoFrameCallback
    const frame = el.requestVideoFrameCallback?.(() => { submitted = true })
    let paint, start, fade, paints = 0
    const finish = () => {
      cancelAnimationFrame(paint)
      if (frame !== undefined) el.cancelVideoFrameCallback(frame)
      stage.style.isolation = isolation
      upper.style.mixBlendMode = ''
      old.style.opacity = el.style.opacity = ''
      this.cpBlend = null
    }
    this.cpBlend = finish
    // A nonzero contribution forces composition of the incoming video.
    set(1 / 255)
    const step = now => {
      start ??= now
      const elapsed = now - start
      // A paused or frozen clip may not submit another frame.
      if (++paints >= 3 && elapsed >= 48 && (submitted || elapsed >= 180)) {
        fade ??= now
        const t = Math.min(1, (now - fade) / 108)
        if (t === 1) return finish()
        set(Math.max(1 / 255, t*t*(3-2*t)))
      }
      paint = requestAnimationFrame(step)
    }
    paint = requestAnimationFrame(step)
  },

  preloadNext(front) {
    if (this.pending || this.cpBlend || this.ac.signal.aborted || this.frozen || this.dragState.active ||
        front !== this.tiltTarget() || front.loop || front.paused || !Number.isFinite(front.duration)) return
    // A clip can end on a long static pose. Keep playing until the next
    // first frame has actually decoded, even when past a measured cue.
    const left = Math.max(0, (front.cpEndpoint || front.duration) - front.currentTime)
    if (left > (this.cpDragon || this.cpPika ? 2.4 : 1.6)) return
    const planned = window.petMotion.plan(this, Date.now() + left * 1000)
    const el = this.front === 0 ? this.videoB : this.videoA
    const src = this.clipSource(planned.name)
    if (el.cpWarm === src) {
      if (front.cpEndpoint && left === 0 && !front.ended && !el.error &&
          el.readyState >= 3 && el.videoWidth && !this.pendingMove && !this.cpWalking &&
          !this.throwState && !this.sleeping && !this.playback) {
        front.cpEndpoint = 0
        this.handleEnded()
      }
      return
    }
    // Decode the first frame only. No background playback and no third video.
    el.onended = el.ontimeupdate = el.onerror = null
    el.autoplay = el.loop = false
    el.preload = 'auto'
    el.pause()
    el.cpWarm = src
    el.src = src
    el.load()
  },

  switchTo(next, nextOnce, playbackId, url) {
    if (!next || this.ac.signal.aborted) return
    const src = url || this.clipSource(next)
    if (this.pending?.src === src && this.pending.once === nextOnce && !playbackId) return
    if (this.cpGroups && !this.cpGroups.travel.includes(next)) this.facing = 'left'
    this.anim = next
    this.once = !nextOnce
    this.cpPlan = null
    this.cpCancelLoad?.()
    this.cpBlend?.()
    const gen = ++this.gen
    const old = this.tiltTarget()
    const el = this.front === 0 ? this.videoB : this.videoA
    const warm = el.cpWarm === src && !el.error
    el.cpWarm = null
    this.pending = {anim:next, once:nextOnce, gen, src}
    const current = () => this.gen === gen && this.pending?.gen === gen && !this.ac.signal.aborted
    let frame = null, paint = null, timer = null
    const cleanup = () => {
      clearTimeout(timer)
      if (frame !== null) el.cancelVideoFrameCallback(frame)
      if (paint !== null) cancelAnimationFrame(paint)
      el.onerror = null
      this.cpCancelLoad = null
    }
    this.cpCancelLoad = () => {
      cleanup()
      el.pause()
      if (playbackId) this.reportPlayback(playbackId, 'cancelled', 'superseded')
    }
    const fail = (reason) => {
      if (!current()) return
      cleanup()
      this.pending = null
      el.pause()
      this.pendingSquash = false
      this.stopMove()
      if (playbackId) this.reportPlayback(playbackId, 'failed', reason)
      console.warn('[CodexPet] 素材加载失败 ' + next + ' ' + reason)
      // A damaged entry clip would otherwise be retried after every breath.
      // Use the base catalog until the next character selection.
      if (!url && this.cpLong && (this.cpLongNext?.name === next ||
          this.cpLong.catalog.poses.letter.in === next)) {
        this.cpLong = this.cpLongNext = null
      }
      // Keep the previous picture until the replacement is ready. Never
      // recurse through broken assets if the recovery clip itself is missing.
      if (this.frozen) return
      const rest = window.petMotion.breath(this)
      if (this.sleeping) {
        clearTimeout(this.cpNap)
        this.sleeping = false
        this.sleepSet = this.sleepPhase = null
        window.codexDeck?.draw()
      }
      if (next !== rest) this.playOnce(rest)
      else if (old.ended && !old.error && old.currentSrc) this.restartLoop(old)
    }
    let playing = false, decoded = warm && el.readyState >= 2
    const present = () => {
      if (!current() || !playing || !decoded || el.readyState < 2 || !el.videoWidth) return
      cleanup()
      old.onended = old.ontimeupdate = null
      el.style.transform = S.petTransform({facing:this.facing, tiltDeg:this.tiltDeg})
      if ((this.cpDragon || this.cpPika) && this.cpShown && old.readyState >= 2 && old.videoWidth)
        this.bridgeFrames(old, el)
      el.classList.add('is-front')
      old.classList.remove('is-front')
      this.front = 1 - this.front
      old.pause()
      if (this.playback && this.playback !== playbackId)
        this.reportPlayback(this.playback, 'cancelled', 'superseded')
      this.playback = playbackId || null
      this.pending = null
      window.petMotion.shown(this, next)
      const cut = !this.cpPack && !url && !playbackId && nextOnce &&
        window.petHandoffs?.[this.cpRole]?.[next]
      el.cpEndpoint = cut && Math.abs(el.duration - 10.125) < .04 ? cut / 24 : 0
      el.ontimeupdate = () => this.preloadNext(el)
      el.onended = () => {
        if (el !== this.tiltTarget() || this.pending || this.ac.signal.aborted) return
        if (nextOnce) this.handleEnded()
        else this.restartLoop(el)
      }
      if (playbackId) this.reportPlayback(playbackId, 'playing')
      if (this.pendingSquash) {
        this.pendingSquash = false
        this.startSquash(el)
      }
      if (this.pendingMove) this.startMoveDrive(el)
      if (this.frozen && !playbackId) el.pause()
    }
    el.onended = el.ontimeupdate = null
    el.autoplay = false
    el.muted = el.playsInline = true
    el.loop = !nextOnce
    el.preload = 'auto'
    timer = setTimeout(() => fail('asset-load'), 10000)
    el.onerror = () => fail('decode-error')
    if (!warm) {
      el.src = src
      el.load()
    }
    if (!decoded && el.requestVideoFrameCallback)
      frame = el.requestVideoFrameCallback(() => { decoded = true; present() })
    el.play().then(() => {
      if (!current()) return
      playing = true
      if (decoded && el.readyState >= 2) { present(); return }
      // A hidden preloaded video can have its first frame already submitted
      // before rVFC was armed. Bound that wait to two paints after playing.
      paint = requestAnimationFrame(() => {
        paint = requestAnimationFrame(() => { decoded = true; present() })
      })
    }).catch(() => fail('play-rejected'))
  },

})
