/// <reference lib="webworker" />
// Passes the screen picture on to the recorder, frame by frame, off the main thread. The recorder records the
// relay's own track, so when the screen capture gets stuck (long recordings on Windows can freeze on one frame
// while the sound goes on) a fresh capture can be plugged in without stopping or splitting the recording.
// Every frame gets a smooth, always-increasing time, also across a switch to a new capture.

let writer: WritableStreamDefaultWriter<VideoFrame> | null = null
let gen = 0 // which capture is the live one
let frames = 0
let lastAt = 0 // performance.now() of the last frame passed on
let lastTs = -1 // time stamp (µs) of the last frame passed on
let gap = 33_333 // usual distance between frames, µs

async function pump(readable: ReadableStream<VideoFrame>, my: number) {
  const reader = readable.getReader()
  let offset: number | null = null
  let prev = -1
  try {
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      if (my !== gen || !writer) { value.close(); break }
      const ts0: number = value.timestamp ?? 0
      if (prev >= 0 && ts0 > prev) gap = Math.min(200_000, Math.max(5_000, gap * 0.9 + (ts0 - prev) * 0.1))
      prev = ts0
      // a new capture starts its own clock: carry on one frame after the last one
      if (offset === null) offset = lastTs < 0 ? 0 : lastTs + gap - ts0
      let ts: number = ts0 + offset
      if (ts <= lastTs) { ts = lastTs + 1; offset = ts - ts0 }
      let out: VideoFrame
      try { out = new VideoFrame(value, { timestamp: ts }) } finally { value.close() }
      lastTs = ts
      frames++
      lastAt = performance.now()
      try {
        // a busy recorder: drop this frame rather than pile them up in memory
        if ((writer.desiredSize ?? 1) <= 0) { out.close(); continue }
        writer.write(out).catch(() => {})
      } catch { out.close() }
    }
  } catch { /* the capture was stopped */ }
  try { reader.releaseLock() } catch { /* already gone */ }
  try { await readable.cancel() } catch { /* already gone */ }
}

const tick = setInterval(() => postMessage({ frames, idleMs: lastAt ? performance.now() - lastAt : -1 }), 500)

onmessage = (e: MessageEvent) => {
  const m = e.data as { type: 'sink'; writable: WritableStream<VideoFrame> } | { type: 'src'; readable: ReadableStream<VideoFrame> } | { type: 'stop' }
  if (m.type === 'sink') writer = m.writable.getWriter()
  else if (m.type === 'src') { gen++; pump(m.readable, gen) }
  else if (m.type === 'stop') {
    gen++
    clearInterval(tick)
    writer?.close().catch(() => {})
    writer = null
    close()
  }
}
