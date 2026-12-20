import { deflateSync } from 'node:zlib'

const WIDTH = 1200
const HEIGHT = 630
const BYTES_PER_PIXEL = 4
const COLORS = {
  background: [11, 23, 48, 255],
  accent: [247, 184, 1, 255],
  white: [255, 255, 255, 255],
  mint: [91, 207, 174, 255],
} as const

const FONT: Record<string, string[]> = {
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
  $: ['00100', '01111', '10100', '01110', '00101', '11110', '00100'],
  ',': ['00000', '00000', '00000', '00000', '00110', '00110', '00100'],
  '.': ['00000', '00000', '00000', '00000', '00000', '00110', '00110'],
  '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '10000', '11110', '00001', '00001', '11110'],
  '6': ['01110', '10000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01111', '10000', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '10010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '10101', '01010'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
}

const crcTable = Uint32Array.from({ length: 256 }, (_, index) => {
  let value = index
  for (let bit = 0; bit < 8; bit += 1) {
    value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1
  }
  return value >>> 0
})

function crc32(data: Buffer): number {
  let crc = 0xffffffff
  for (const byte of data) crc = crcTable[(crc ^ byte) & 0xff]! ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

function pngChunk(type: string, data: Buffer): Buffer {
  const typeBuffer = Buffer.from(type, 'ascii')
  const chunk = Buffer.alloc(12 + data.length)
  chunk.writeUInt32BE(data.length, 0)
  typeBuffer.copy(chunk, 4)
  data.copy(chunk, 8)
  chunk.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 8 + data.length)
  return chunk
}

function drawRect(
  pixels: Buffer,
  x: number,
  y: number,
  width: number,
  height: number,
  color: readonly number[],
): void {
  for (let row = y; row < y + height; row += 1) {
    for (let column = x; column < x + width; column += 1) {
      const offset = (row * WIDTH + column) * BYTES_PER_PIXEL
      pixels.set(color, offset)
    }
  }
}

function drawText(
  pixels: Buffer,
  text: string,
  top: number,
  scale: number,
  color: readonly number[],
): void {
  const normalized = text.toUpperCase()
  const textWidth = (normalized.length * 6 - 1) * scale
  let left = Math.floor((WIDTH - textWidth) / 2)

  for (const character of normalized) {
    const glyph = FONT[character] ?? FONT[' ']
    for (let row = 0; row < glyph!.length; row += 1) {
      for (let column = 0; column < glyph![row]!.length; column += 1) {
        if (glyph![row]![column] === '1') {
          drawRect(pixels, left + column * scale, top + row * scale, scale, scale, color)
        }
      }
    }
    left += 6 * scale
  }
}

function makePngChunkedImage(savingsText: string): Buffer {
  const rowLength = WIDTH * BYTES_PER_PIXEL
  const pixels = Buffer.alloc(rowLength * HEIGHT)
  for (let y = 0; y < HEIGHT; y += 1) {
    const rowStart = y * rowLength
    for (let x = 0; x < WIDTH; x += 1) {
      const offset = rowStart + x * BYTES_PER_PIXEL
      pixels.set(COLORS.background, offset)
    }
  }

  drawRect(pixels, 0, 0, WIDTH, 14, COLORS.accent)
  drawRect(pixels, 108, 182, 984, 2, COLORS.mint)
  drawText(pixels, 'LLM COST OPTIMIZER', 93, 5, COLORS.mint)
  drawText(pixels, 'ESTIMATED MONTHLY SAVINGS', 223, 5, COLORS.white)
  const amountScale = Math.min(13, Math.floor(1000 / (savingsText.length * 6)))
  drawText(pixels, savingsText, 329, Math.max(5, amountScale), COLORS.accent)
  drawText(pixels, 'VIEW PUBLIC REPORT', 511, 3, COLORS.white)

  const header = Buffer.alloc(13)
  header.writeUInt32BE(WIDTH, 0)
  header.writeUInt32BE(HEIGHT, 4)
  header[8] = 8
  header[9] = 6
  header[10] = 0
  header[11] = 0
  header[12] = 0
  const scanlines = Buffer.alloc((rowLength + 1) * HEIGHT)
  for (let y = 0; y < HEIGHT; y += 1) {
    const sourceStart = y * rowLength
    const targetStart = y * (rowLength + 1)
    scanlines[targetStart] = 0
    pixels.copy(scanlines, targetStart + 1, sourceStart, sourceStart + rowLength)
  }

  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    pngChunk('IHDR', header),
    pngChunk('IDAT', deflateSync(scanlines)),
    pngChunk('IEND', Buffer.alloc(0)),
  ])
}

export function renderSavingsPng(savings: number | null): Buffer {
  let text =
    savings === null
      ? 'SAVINGS UNAVAILABLE'
      : new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(savings)
  if (text.length > 18 && savings !== null) {
    text = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(savings)
  }
  return makePngChunkedImage(text)
}
