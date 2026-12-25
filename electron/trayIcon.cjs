const zlib = require('zlib');

function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return (c ^ -1) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  const crcVal = crc32(Buffer.concat([typeBuf, data]));
  crcBuf.writeUInt32BE(crcVal, 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

/**
 * Generates a crisp 32x32 RGBA PNG icon (dark obsidian circle with glowing cyan ring + 'a' dot)
 * for the Windows system tray without needing external binary assets.
 */
function createAashiTrayPngBuffer() {
  const size = 32;
  const raw = Buffer.alloc((size * 4 + 1) * size);
  const cx = 15.5;
  const cy = 15.5;

  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0; // PNG filter type 0
    for (let x = 0; x < size; x++) {
      const idx = rowStart + 1 + x * 4;
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;

      if (dist <= 15) {
        // Dark obsidian background circle
        r = 10;
        g = 17;
        b = 32;
        a = 255;

        // Glowing cyan outer ring
        if (dist >= 11.5 && dist <= 14.2) {
          r = 34;
          g = 211;
          b = 238;
          a = 255;
        }
        // Bright center core / A-peak glyph
        const inLeftLeg = y >= 8 && y <= 23 && Math.abs(x - (15.5 - (y - 8) * 0.42)) <= 1.45;
        const inRightLeg = y >= 8 && y <= 23 && Math.abs(x - (15.5 + (y - 8) * 0.42)) <= 1.45;
        const inCrossbar = y >= 17 && y <= 19 && x >= 11 && x <= 20;
        if (inLeftLeg || inRightLeg || inCrossbar) {
          r = 248;
          g = 250;
          b = 252;
          a = 255;
        }
      }

      raw[idx] = r;
      raw[idx + 1] = g;
      raw[idx + 2] = b;
      raw[idx + 3] = a;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = zlib.deflateSync(raw);
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', idat),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

module.exports = { createAashiTrayPngBuffer };
