/** WebM frame list for fast export of screen recordings (npm test). */
import './_env'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { scanWebm, webCodecs, type Bytes } from '../src/engine/webm'

// ---- a tiny EBML writer
const idBytes = (id: number) => { const b: number[] = []; while (id > 0) { b.unshift(id & 0xff); id = Math.floor(id / 256) } return b }
const size = (n: number) => n < 0x7f ? [0x80 | n] : [0x40 | (n >> 8), n & 0xff]
const UNKNOWN = [0x01, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff]
const el = (id: number, body: number[]) => [...idBytes(id), ...size(body.length), ...body]
const open = (id: number) => [...idBytes(id), ...UNKNOWN] // live recordings: size not known
const u8 = (v: number) => [v]
const u16 = (v: number) => [v >> 8, v & 0xff]
const str = (s: string) => [...s].map((c) => c.charCodeAt(0))
const simple = (track: number, rel: number, key: boolean, payload: number[]) => el(0xa3, [0x80 | track, ...u16(rel & 0xffff), key ? 0x80 : 0, ...payload])

const bytes = (a: number[]): Bytes => { const b = Uint8Array.from(a); return { size: b.length, read: async (p, n) => b.slice(p, p + n) } }

function recording(): number[] {
  const tracks = el(0x1654ae6b, [
    ...el(0xae, [...el(0xd7, u8(1)), ...el(0x83, u8(2)), ...el(0x86, str('A_OPUS'))]),
    ...el(0xae, [...el(0xd7, u8(2)), ...el(0x83, u8(1)), ...el(0x86, str('V_VP9')), ...el(0xe0, [...el(0xb0, u16(1920)), ...el(0xba, u16(1080)), ...el(0x55b0, [...el(0x55b1, u8(1)), ...el(0x55b9, u8(2)), ...el(0x55ba, u8(13)), ...el(0x55bb, u8(1))])])]),
  ])
  const cluster = (tc: number, frames: number[][]) => [...open(0x1f43b675), ...el(0xe7, u16(tc)), ...frames.flat()]
  return [
    ...el(0x1a45dfa3, [...el(0x4282, str('webm'))]),
    ...open(0x18538067),
    ...el(0x1549a966, [...el(0x2ad7b1, [0x0f, 0x42, 0x40])]), // 1 ms
    ...tracks,
    ...cluster(0, [simple(2, 0, true, [1, 2, 3]), simple(1, 0, true, [9, 9]), simple(2, 33, false, [4, 5]), simple(2, 66, false, [6])]),
    ...cluster(100, [simple(2, 0, true, [7, 7, 7, 7]), simple(2, 33, false, [8])]),
    ...cluster(200, [el(0xa0, [...el(0xa1, [0x82, 0, 0, 0, 1]), ...el(0xfb, u8(33))]), el(0xa0, [...el(0xa1, [0x82, 0, 33, 0, 2])])]),
  ]
}

test('webm: finds every video frame of a live recording (unknown sizes), with times and keyframes', async () => {
  const file = recording()
  const v = await scanWebm(bytes(file))
  assert.ok(v)
  assert.equal(v.codecId, 'V_VP9')
  assert.deepEqual([v.width, v.height], [1920, 1080])
  // screen recordings are full range: the decoder must be told, or colours come out brighter
  assert.deepEqual(v.color, { matrix: 'bt709', fullRange: true, transfer: 'iec61966-2-1', primaries: 'bt709' })
  assert.deepEqual(v.samples.map((s) => s.cts), [0, 33000, 66000, 100000, 133000, 200000, 233000])
  assert.deepEqual(v.samples.map((s) => s.is_sync), [true, false, false, true, false, false, true])
  assert.deepEqual(v.samples.map((s) => s.size), [3, 2, 1, 4, 1, 1, 1])
  // offsets point at the frame data itself
  assert.deepEqual(file.slice(v.samples[3].offset, v.samples[3].offset + 4), [7, 7, 7, 7])
  assert.equal(v.samples[0].duration, 33000)
  assert.ok(v.samples.every((s) => s.timescale === 1e6 && s.dts === s.cts))
})

test('webm: a file cut off in the middle keeps the frames before the cut', async () => {
  const file = recording()
  const v = await scanWebm(bytes(file.slice(0, file.length - 30)))
  assert.ok(v && v.samples.length >= 4 && v.samples.length < 7)
})

test('webm: not a WebM file, or no video track', async () => {
  assert.equal(await scanWebm(bytes([0, 0, 0, 0x20, ...str('ftypisom')])), null)
  assert.equal(await scanWebm(bytes([...el(0x1a45dfa3, []), ...open(0x18538067)])), null)
})

test('webm: codec names for the decoder', () => {
  assert.deepEqual(webCodecs({ codecId: 'V_VP8' }), ['vp8'])
  assert.equal(webCodecs({ codecId: 'V_VP9' })[0], 'vp09.00.10.08')
  assert.deepEqual(webCodecs({ codecId: 'V_MPEG4/ISO/AVC', priv: Uint8Array.from([1, 0x64, 0x00, 0x28, 0xff]) }), ['avc1.640028'])
  assert.deepEqual(webCodecs({ codecId: 'V_THEORA' }), [])
})
