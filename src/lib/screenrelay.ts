// Keeps long screen recordings alive. The recorder records a relay track that gets its pictures from the
// screen capture (src/lib/screenrelay.worker.ts). If the capture stops sending pictures (on Windows a long
// recording could freeze on one frame after 10-12 minutes while sound and the camera went on), a fresh capture
// of the same screen is plugged into the relay: the recording itself never stops and stays one file.

/* Chromium's breakout-box API (window context). Not in TypeScript's DOM types yet. */
interface TrackProcessor { readable: ReadableStream<VideoFrame> }
interface TrackGenerator extends MediaStreamTrack { writable: WritableStream<VideoFrame> }
type ProcessorCtor = new (o: { track: MediaStreamTrack; maxBufferSize?: number }) => TrackProcessor
type GeneratorCtor = new (o: { kind: 'video' }) => TrackGenerator
const g = globalThis as unknown as { MediaStreamTrackProcessor?: ProcessorCtor; MediaStreamTrackGenerator?: GeneratorCtor }

/** Whether this browser can relay frames (Chrome, Edge and the Windows app can). Elsewhere the capture is recorded directly. */
export const canRelay = () =>
  typeof g.MediaStreamTrackProcessor === 'function' && typeof g.MediaStreamTrackGenerator === 'function' &&
  typeof Worker !== 'undefined' && typeof VideoFrame !== 'undefined'

export interface Relay {
  /** The track to record. It stays the same for the whole recording. */
  track: MediaStreamTrack
  /** Feeds the relay from another capture (the old one should be stopped by the caller). */
  swap(src: MediaStreamTrack): void
  /** Frames passed on so far, and how long since the last one (ms; -1 before the first). */
  health(): { frames: number; idleMs: number }
  stop(): void
}

export function startRelay(src: MediaStreamTrack): Relay {
  const Gen = g.MediaStreamTrackGenerator!, Proc = g.MediaStreamTrackProcessor!
  const gen = new Gen({ kind: 'video' })
  const worker = new Worker(new URL('./screenrelay.worker.ts', import.meta.url), { type: 'module' })
  let state = { frames: 0, idleMs: -1 }
  let at = performance.now()
  worker.onmessage = (e) => { state = e.data; at = performance.now() }
  worker.postMessage({ type: 'sink', writable: gen.writable }, [gen.writable as unknown as Transferable])
  const feed = (t: MediaStreamTrack) => {
    const { readable } = new Proc({ track: t, maxBufferSize: 2 })
    worker.postMessage({ type: 'src', readable }, [readable as unknown as Transferable])
  }
  feed(src)
  let stopped = false
  return {
    track: gen,
    swap: (t) => { if (!stopped) feed(t) },
    // the worker reports twice a second; if it went quiet too, count that time as idle as well
    health: () => ({ frames: state.frames, idleMs: state.idleMs < 0 ? -1 : state.idleMs + (performance.now() - at) }),
    stop: () => {
      if (stopped) return
      stopped = true
      worker.postMessage({ type: 'stop' })
      setTimeout(() => worker.terminate(), 1000)
      gen.stop()
    },
  }
}

/**
 * Decides when the picture counts as stuck: no frame for `base` ms (a still screen still sends frames, a
 * stuck capture sends none). After each repair the wait doubles (up to a minute) so a screen that really
 * sends nothing is not reopened again and again; it goes back to `base` once pictures flow for a while.
 */
export class StallWatch {
  private tries = 0
  private okSince: number | null = null
  private busy = false
  private base: number
  private max: number
  constructor(base = 6000, max = 60000) { this.base = base; this.max = max }
  /** The wait now in force (ms). */
  get limit() { return Math.min(this.max, this.base * 2 ** this.tries) }
  /** Call about once a second with the relay's idle time; true means: repair now. */
  check(idleMs: number, now = performance.now()): boolean {
    if (this.busy) return false
    if (idleMs < 0) return false // nothing yet: the capture is still starting
    if (idleMs < 1500) {
      if (this.okSince === null) this.okSince = now
      else if (this.tries && now - this.okSince > 60000) this.tries = 0
      return false
    }
    this.okSince = null
    return idleMs >= this.limit
  }
  /** A repair started / finished. */
  start() { this.busy = true }
  done() { this.busy = false; this.tries++ }
}
