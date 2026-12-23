/**
 * A small WebM / Matroska reader: finds every video frame (where it sits in the file, its time and
 * whether it is a keyframe) so export can decode the video in order with WebCodecs.
 *
 * Why: screen and camera recordings are WebM files made by MediaRecorder. They have no seek index,
 * and long ones (over 400 MB) never get one. Export used to read them by seeking a hidden <video>
 * once per frame, which on a long recording costs up to a second a frame: a 5-minute video took
 * 1-2 hours. Reading the frames in order is the same speed as an MP4.
 *
 * It reads the file in 4 MB pieces from start to end once, keeping only the frame list.
 */

export interface WebmSample { offset: number; size: number; cts: number; dts: number; duration: number; is_sync: boolean; timescale: number }

export interface WebmVideo {
  /** Matroska codec id, e.g. V_VP9 */
  codecId: string
  /** CodecPrivate (avcC for H.264) */
  priv?: Uint8Array
  width: number
  height: number
  /** colours as the file states them (screen recordings are often full range); without it the decoder guesses */
  color?: VideoColorSpaceInit
  /** in file order; times in microseconds (timescale 1e6) */
  samples: WebmSample[]
}

const ID = {
  EBML: 0x1a45dfa3, Segment: 0x18538067, Info: 0x1549a966, TimecodeScale: 0x2ad7b1, Tracks: 0x1654ae6b,
  TrackEntry: 0xae, TrackNumber: 0xd7, TrackType: 0x83, CodecID: 0x86, CodecPrivate: 0x63a2, Video: 0xe0,
  PixelWidth: 0xb0, PixelHeight: 0xba, Colour: 0x55b0, Matrix: 0x55b1, Range: 0x55b9, Transfer: 0x55ba, Primaries: 0x55bb, Cluster: 0x1f43b675, Timecode: 0xe7, SimpleBlock: 0xa3,
  BlockGroup: 0xa0, Block: 0xa1, ReferenceBlock: 0xfb,
}

/** Masters whose children are read in place (also works when their size is unknown, as in live recordings). */
const DESCEND = new Set([ID.Segment, ID.Cluster, ID.BlockGroup])

/** Reads a byte source in big pieces; `at(pos, n)` gives n bytes from pos (fewer at the end of the file). */
export interface Bytes { size: number; read(pos: number, n: number): Promise<Uint8Array> }

export function blobBytes(file: Blob): Bytes {
  return { size: file.size, read: async (pos, n) => new Uint8Array(await file.slice(pos, Math.min(file.size, pos + n)).arrayBuffer()) }
}

class Window {
  private buf: Uint8Array = new Uint8Array(0)
  private start = 0
  private src: Bytes
  private piece: number
  constructor(src: Bytes, piece = 4 << 20) { this.src = src; this.piece = piece }
  get size() { return this.src.size }
  /** Bytes [pos, pos + n), fewer at the end of the file. */
  async get(pos: number, n: number): Promise<Uint8Array> {
    const end = Math.min(this.src.size, pos + n)
    if (pos < this.start || end > this.start + this.buf.length) {
      this.buf = await this.src.read(pos, Math.max(n, this.piece))
      this.start = pos
    }
    return this.buf.subarray(pos - this.start, end - this.start)
  }
}

/** EBML variable-length number at b[i]: its length and value (value -1 = unknown size). */
function vint(b: Uint8Array, i: number, keepMarker: boolean): [number, number] | null {
  const first = b[i]
  if (first === undefined || first === 0) return null
  let len = 1
  while (len <= 8 && !(first & (0x80 >> (len - 1)))) len++
  if (len > 8 || i + len > b.length) return null
  let v = keepMarker ? first : first & (0xff >> len)
  let allOnes = v === (0xff >> len)
  for (let k = 1; k < len; k++) { v = v * 256 + b[i + k]; if (b[i + k] !== 0xff) allOnes = false }
  return [len, !keepMarker && allOnes ? -1 : v]
}

const uint = (b: Uint8Array) => { let v = 0; for (const x of b) v = v * 256 + x; return v }

/** Children of a master element held fully in memory. */
function* children(b: Uint8Array): Generator<[number, Uint8Array]> {
  let i = 0
  while (i < b.length) {
    const id = vint(b, i, true); if (!id) return
    const sz = vint(b, i + id[0], false); if (!sz || sz[1] < 0) return
    const s = i + id[0] + sz[0]
    yield [id[1], b.subarray(s, s + sz[1])]
    i = s + sz[1]
  }
}

interface Track { num: number; type: number; codecId: string; priv?: Uint8Array; width: number; height: number; color?: VideoColorSpaceInit }

// Matroska Colour codes (ISO/IEC 23091-4) to WebCodecs names
const PRIMARIES: Record<number, VideoColorPrimaries> = { 1: 'bt709', 5: 'bt470bg', 6: 'smpte170m', 9: 'bt2020' as VideoColorPrimaries, 12: 'smpte432' as VideoColorPrimaries }
const TRANSFER: Record<number, VideoTransferCharacteristics> = { 1: 'bt709', 6: 'smpte170m', 8: 'linear' as VideoTransferCharacteristics, 13: 'iec61966-2-1', 16: 'pq' as VideoTransferCharacteristics, 18: 'hlg' as VideoTransferCharacteristics }
const MATRIX: Record<number, VideoMatrixCoefficients> = { 0: 'rgb', 1: 'bt709', 5: 'bt470bg', 6: 'smpte170m', 9: 'bt2020-ncl' as VideoMatrixCoefficients }

function parseColour(b: Uint8Array): VideoColorSpaceInit | undefined {
  const c: VideoColorSpaceInit = {}
  for (const [id, v] of children(b)) {
    const n = uint(v)
    if (id === ID.Matrix && MATRIX[n]) c.matrix = MATRIX[n]
    else if (id === ID.Primaries && PRIMARIES[n]) c.primaries = PRIMARIES[n]
    else if (id === ID.Transfer && TRANSFER[n]) c.transfer = TRANSFER[n]
    else if (id === ID.Range && (n === 1 || n === 2)) c.fullRange = n === 2
  }
  return Object.keys(c).length ? c : undefined
}

function parseTracks(b: Uint8Array): Track[] {
  const out: Track[] = []
  for (const [id, e] of children(b)) {
    if (id !== ID.TrackEntry) continue
    const t: Track = { num: 0, type: 0, codecId: '', width: 0, height: 0 }
    for (const [cid, c] of children(e)) {
      if (cid === ID.TrackNumber) t.num = uint(c)
      else if (cid === ID.TrackType) t.type = uint(c)
      else if (cid === ID.CodecID) t.codecId = new TextDecoder().decode(c).replace(/\0+$/, '')
      else if (cid === ID.CodecPrivate) t.priv = c.slice()
      else if (cid === ID.Video) for (const [vid, v] of children(c)) {
        if (vid === ID.PixelWidth) t.width = uint(v)
        else if (vid === ID.PixelHeight) t.height = uint(v)
        else if (vid === ID.Colour) t.color = parseColour(v)
      }
    }
    out.push(t)
  }
  return out
}

/** Frame list of the first video track, or null when this is not a WebM/Matroska file we can read in order. */
export async function scanWebm(src: Bytes): Promise<WebmVideo | null> {
  const w = new Window(src)
  const head = await w.get(0, 4)
  if (uint(head) !== ID.EBML) return null
  let scale = 1e6 // ns per timecode unit
  let video: Track | null = null
  let clusterTime = 0
  let groupEnd = -1
  let groupBlock: WebmSample | null = null
  const samples: WebmSample[] = []
  let pos = 0
  while (pos < w.size) {
    const h = await w.get(pos, 16)
    const id = vint(h, 0, true); if (!id) break
    const sz = vint(h, id[0], false); if (!sz) break
    const data = pos + id[0] + sz[0]
    const size = sz[1]
    if (groupEnd >= 0 && pos >= groupEnd) { groupEnd = -1; groupBlock = null }
    if (DESCEND.has(id[1])) {
      if (id[1] === ID.BlockGroup && size >= 0) { groupEnd = data + size; groupBlock = null }
      pos = data
      continue
    }
    if (size < 0 || data + size > w.size) break // unknown size of a leaf, or the file was cut off here
    if (id[1] === ID.Info || id[1] === ID.Tracks) {
      const b = await w.get(data, size)
      if (id[1] === ID.Info) { for (const [cid, c] of children(b)) if (cid === ID.TimecodeScale) scale = uint(c) || 1e6 }
      else video = parseTracks(b).find((t) => t.type === 1) ?? null
    } else if (id[1] === ID.Timecode) {
      clusterTime = uint(await w.get(data, size))
    } else if ((id[1] === ID.SimpleBlock || id[1] === ID.Block) && video) {
      const b = await w.get(data, Math.min(size, 16))
      const tn = vint(b, 0, false)
      if (tn && tn[1] === video.num && b.length >= tn[0] + 3) {
        const rel = ((b[tn[0]] << 8) | b[tn[0] + 1]) << 16 >> 16
        const flags = b[tn[0] + 2]
        if (flags & 0x06) return null // laced video frames: not worth handling, the slow reader copes
        const hl = tn[0] + 3
        const s: WebmSample = {
          offset: data + hl, size: size - hl, cts: 0, dts: 0, duration: 0, timescale: 1e6,
          is_sync: id[1] === ID.SimpleBlock ? !!(flags & 0x80) : true,
        }
        s.cts = s.dts = Math.round(((clusterTime + rel) * scale) / 1000)
        samples.push(s)
        if (id[1] === ID.Block) groupBlock = s
      }
    } else if (id[1] === ID.ReferenceBlock && groupBlock) {
      groupBlock.is_sync = false // a Block that refers to another one is not a keyframe
    }
    pos = data + size
  }
  if (!video || !samples.length) return null
  for (let i = 0; i < samples.length; i++) {
    const next = samples[i + 1]
    samples[i].duration = next && next.cts > samples[i].cts ? next.cts - samples[i].cts : i ? samples[i - 1].duration || 33333 : 33333
  }
  return { codecId: video.codecId, priv: video.priv, width: video.width, height: video.height, color: video.color, samples }
}

const hex2 = (n: number) => n.toString(16).padStart(2, '0')

/** WebCodecs codec strings to try for a Matroska codec id, best first. */
export function webCodecs(v: Pick<WebmVideo, 'codecId' | 'priv'>): string[] {
  switch (v.codecId) {
    case 'V_VP8': return ['vp8']
    case 'V_VP9': return ['vp09.00.10.08', 'vp09.00.41.08', 'vp09.02.10.10', 'vp9']
    case 'V_AV1': return ['av01.0.08M.08', 'av01.0.04M.08']
    case 'V_MPEG4/ISO/AVC': return v.priv && v.priv.length > 3 ? [`avc1.${hex2(v.priv[1])}${hex2(v.priv[2])}${hex2(v.priv[3])}`] : []
    default: return []
  }
}
