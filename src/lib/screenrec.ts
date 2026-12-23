import { fetchFile } from '@ffmpeg/util'
import { getFFmpeg, runFFmpeg } from './ffmpeg'
import { desktop } from './desktop'

/** Screen capture needs getDisplayMedia: desktop browsers and the Windows app, not Android. */
export const canRecordScreen = () => typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getDisplayMedia

export type Surface = 'monitor' | 'window' | 'browser'

/** Camera recording needs getUserMedia: phones, the Windows app and every modern browser. */
export const canRecordCamera = () => typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia

/** Opens a camera (a given one, or the front camera). Big for a camera-only video, smaller for a bubble. */
export async function openCamera(deviceId: string | null, big: boolean) {
  const size = big ? { width: { ideal: 1920 }, height: { ideal: 1080 } } : { width: { ideal: 1280 }, height: { ideal: 720 } }
  return navigator.mediaDevices.getUserMedia({
    video: { ...(deviceId ? { deviceId: { exact: deviceId } } : { facingMode: 'user' }), ...size, frameRate: { ideal: 30 } },
    audio: false,
  })
}

/** The cameras on this device (names show only after camera permission was given). */
export async function listCameras() {
  try { return (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput') } catch { return [] }
}

export const micStream = () => navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })

/** Asks the user to share a screen, window or tab, optionally with the computer's sound. */
export async function captureScreen(surface: Surface, systemAudio: boolean) {
  return navigator.mediaDevices.getDisplayMedia({
    // 30 pictures a second at most: 60 on a fast laptop screen doubles the encoder's work for no gain in a tutorial
    video: { displaySurface: surface, frameRate: { ideal: 30, max: 30 } },
    audio: systemAudio,
    // Chromium-only hints; other browsers ignore them
    selfBrowserSurface: 'exclude', surfaceSwitching: 'include', systemAudio: systemAudio ? 'include' : 'exclude',
    monitorTypeSurfaces: 'include',
  } as DisplayMediaStreamOptions)
}

/**
 * The Windows app reopens the screen or window being recorded, without the picker (for a picture that got
 * stuck). Only the picture: the computer sound keeps coming from the first capture. Null where not possible.
 */
export async function recaptureScreen(like: MediaStreamTrack | null): Promise<MediaStream | null> {
  if (!desktop?.recSource) return null
  const id = await desktop.recSource().catch(() => null)
  if (!id) return null
  const set = like?.getSettings() ?? {}
  // Electron's own way to open a known screen: needs no click, unlike getDisplayMedia
  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { mandatory: { chromeMediaSource: 'desktop', chromeMediaSourceId: id, maxFrameRate: 30, ...(set.width && set.height ? { maxWidth: set.width, maxHeight: set.height } : {}) } },
    } as unknown as MediaStreamConstraints)
  } catch { /* fall back to the picker path, answered by the app without showing it */ }
  try {
    desktop.recRepick?.()
    return await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: { ideal: 30, max: 30 } }, audio: false })
  } catch {
    return null
  }
}

export function recorderMime() {
  const types = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4']
  return types.find((m) => MediaRecorder.isTypeSupported(m)) ?? ''
}

/**
 * One stream with the screen picture plus the computer sound and/or microphone mixed together.
 * Call the returned stop() to release the microphone and the mixer.
 */
export function mixStreams(screen: MediaStream, mic: MediaStream | null) {
  const audio = [...screen.getAudioTracks(), ...(mic?.getAudioTracks() ?? [])]
  if (audio.length <= 1) {
    return { stream: new MediaStream([...screen.getVideoTracks(), ...audio]), stop: () => mic?.getTracks().forEach((t) => t.stop()) }
  }
  const ac = new AudioContext()
  const dest = ac.createMediaStreamDestination()
  for (const s of [screen, mic!]) {
    if (s.getAudioTracks().length) ac.createMediaStreamSource(new MediaStream(s.getAudioTracks())).connect(dest)
  }
  return {
    stream: new MediaStream([...screen.getVideoTracks(), ...dest.stream.getAudioTracks()]),
    stop: () => { mic?.getTracks().forEach((t) => t.stop()); ac.close().catch(() => {}) },
  }
}

/**
 * Browser recordings have no duration or seek index, which makes them slow to scrub and export.
 * A stream copy through ffmpeg adds both without re-encoding. Falls back to the original file.
 */
export async function finishRecording(blob: Blob): Promise<Blob> {
  if (!blob.type.includes('webm') || blob.size > 400 * 1048576) return blob
  try {
    const ff = await getFFmpeg()
    await ff.writeFile('rec.webm', await fetchFile(blob))
    try {
      const { code } = await runFFmpeg(['-i', 'rec.webm', '-map', '0', '-c', 'copy', 'rec-fixed.webm'])
      if (code !== 0) return blob
      const data = (await ff.readFile('rec-fixed.webm')) as Uint8Array
      return data.length ? new Blob([data.slice().buffer], { type: 'video/webm' }) : blob
    } finally {
      await ff.deleteFile('rec.webm').catch(() => {})
      await ff.deleteFile('rec-fixed.webm').catch(() => {})
    }
  } catch {
    return blob
  }
}
