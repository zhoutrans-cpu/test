// MP4 封装：一条 H.264 画面轨，一条 AAC 声音轨。目录（moov）写在最前面，网站边下边放、手机相册和各个平台上传都认。
//   const m = new Mp4({ w, h, fps, color });  m.video(chunk, meta) 编码器每吐一块就交进来；m.audio(track) 声音整条一次给；m.finish() → Blob
// 画面和声音按秒交错着放；数据攒够十几兆就交给浏览器存成 Blob，几百兆的片子不会压在脚本的内存里。
const enc = new TextEncoder(), u8 = (...a) => Uint8Array.from(a), u16 = (...a) => u8(...a.flatMap((v) => [v >> 8 & 255, v & 255])), u32 = (...a) => u8(...a.flatMap((v) => [v >>> 24, v >> 16 & 255, v >> 8 & 255, v & 255]));
const join = (L) => { let n = 0; for (const x of L) n += x.length; const o = new Uint8Array(n); n = 0; for (const x of L) { o.set(x, n); n += x.length; } return o; };
/** 一个盒子：四个字的名字，后面随便多少段内容 */
const box = (name, ...body) => { const b = join(body.flat()); return join([u32(b.length + 8), u8(...[...name].map((c) => c.charCodeAt(0))), b]); };
const full = (name, ver, flags, ...body) => box(name, u8(ver, flags >> 16 & 255, flags >> 8 & 255, flags & 255), ...body);
/** 一长串 32 位数 */
const words = (L) => { const o = new Uint8Array(L.length * 4), d = new DataView(o.buffer); for (let i = 0; i < L.length; i++) d.setUint32(i * 4, L[i]); return o; };
/** 连着相同的合成 [个数, 值] */
const runs = (L) => { const o = []; for (const v of L) { const n = o.length; if (n && o[n - 1] === v) o[n - 2]++; else o.push(1, v); } return o; };
const MATRIX = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000);
// 色彩标签：WebCodecs 的叫法 → 国标编号。不标的话，有的播放器会按标清的算法还原，颜色就偏了
const PRI = { bt709: 1, bt470bg: 5, smpte170m: 6, bt2020: 9, smpte432: 12 }, TRC = { bt709: 1, smpte170m: 6, linear: 8, 'iec61966-2-1': 13, pq: 16, hlg: 18 }, MAT = { rgb: 0, bt709: 1, bt470bg: 5, smpte170m: 6, 'bt2020-ncl': 9 };

/** 有的编码器不给“开头描述”，数据里用 00 00 00 01 分段：换成 MP4 要的“长度 + 内容” */
function nals(b) { const L = []; let i = 0, s = -1; while (i + 2 < b.length) { if (!b[i] && !b[i + 1] && b[i + 2] === 1) { if (s >= 0) L.push(b.subarray(s, b[i - 1] === 0 ? i - 1 : i)); s = i += 3; } else i++; } if (s >= 0) L.push(b.subarray(s)); return L; }
const annexb = (b) => b.length > 4 && !b[0] && !b[1] && (b[2] === 1 || (!b[2] && b[3] === 1));
function avcC(L) { const sps = L.find((n) => (n[0] & 31) === 7), pps = L.find((n) => (n[0] & 31) === 8); if (!sps || !pps) return null; const hi = [100, 110, 122, 144].includes(sps[1]) ? u8(0xfd, 0xf8, 0xf8, 0) : u8(); return join([u8(1, sps[1], sps[2], sps[3], 0xff, 0xe1), u16(sps.length), sps, u8(1), u16(pps.length), pps, hi]); }

/**
 * 事先压好的声音（ADTS 封装的 AAC-LC）：拆成一包一包。每包 1024 个采样，开头有 1024 个是编码器垫的
 * cut(a, b)：取第 a 秒到第 b 秒。解码器要靠前一包才还原得出这一包，所以多带一包，再告诉播放器从哪个采样听起
 */
export class Track {
  constructor(bytes) {
    const L = this.packs = []; for (let i = 0; i + 7 < bytes.length;) { if (bytes[i] !== 0xff || (bytes[i + 1] & 0xf6) !== 0xf0) throw new Error('声音数据不对'); const head = bytes[i + 1] & 1 ? 7 : 9, n = (bytes[i + 3] & 3) << 11 | bytes[i + 4] << 3 | bytes[i + 5] >> 5; if (!L.length) { const type = (bytes[i + 2] >> 6) + 1, fr = bytes[i + 2] >> 2 & 15; this.ch = (bytes[i + 2] & 1) << 2 | bytes[i + 3] >> 6; this.rate = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000][fr]; this.asc = u8(type << 3 | fr >> 1, (fr & 1) << 7 | this.ch << 3); } L.push(bytes.subarray(i + head, i + n)); i += n; }
    this.length = (L.length * 1024 - 1024) / this.rate; // 去掉垫的那一包，还有多少秒
  }
  cut(a = 0, b = this.length) { const s0 = Math.round(a * this.rate), s1 = Math.min(Math.round(b * this.rate), this.packs.length * 1024 - 1024), p0 = s0 >> 10, p1 = Math.min(this.packs.length, Math.ceil((s1 + 1024) / 1024)); return { rate: this.rate, ch: this.ch, asc: this.asc, packs: this.packs.slice(p0, p1), skip: s0 + 1024 - p0 * 1024, len: s1 - s0 }; }
}

export class Mp4 {
  /** color：交给编码器的画面是哪种颜色（WebCodecs 的叫法）；不说就听编码器的 */
  constructor({ w, h, fps = 30, name = '', color = null }) { Object.assign(this, { w, h, fps, name, color }); this.V = { size: [], pts: [], key: [], at: [] }; this.A = { size: [], at: [] }; this.now = []; this.parts = []; this.blobs = []; this.held = 0; this.bytes = 0; this.snd = null; }
  /** 声音要在第一帧画面之前交进来 */
  audio(t) { this.snd = t; this.ai = 0; }
  video(chunk, meta) {
    let b = new Uint8Array(chunk.byteLength); chunk.copyTo(b); const c = meta?.decoderConfig; if (c?.colorSpace) this.color ??= c.colorSpace; if (c?.description && !this.desc) { const d = c.description; this.desc = d.buffer ? new Uint8Array(d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength)) : new Uint8Array(d.slice(0)); }
    if (annexb(b) && !(this.desc && this.desc[0] === 1 && !this.raw)) { this.raw = true; const L = nals(b); this.desc ??= avcC(L); b = join(L.filter((n) => ![7, 8, 9].includes(n[0] & 31)).flatMap((n) => [u32(n.length), n])); }
    const V = this.V; if (chunk.type === 'key') V.key.push(V.size.length + 1); V.size.push(b.length); V.pts.push(Math.round((chunk.timestamp * this.fps) / 1e6)); this.now.push(b); if (this.now.length >= this.fps) this.flush();
  }
  put(L) { for (const b of L) { this.parts.push(b); this.held += b.length; this.bytes += b.length; } if (this.held > 1.6e7) { this.blobs.push(new Blob(this.parts)); this.parts = []; this.held = 0; } }
  /** 一秒画面后面跟一秒声音 */
  flush(end) {
    const V = this.V, A = this.A, S = this.snd; if (this.now.length) { V.at.push([this.now.length, this.bytes]); this.put(this.now); this.now = []; }
    if (S) { const to = end ? S.packs.length : Math.min(S.packs.length, Math.ceil(((V.size.length / this.fps) * S.rate + S.skip) / 1024)); if (to > this.ai) { const L = S.packs.slice(this.ai, to); this.ai = to; A.at.push([L.length, this.bytes]); for (const p of L) A.size.push(p.length); this.put(L); } }
  }
  finish() {
    this.flush(true); const { V, w, h, fps } = this, n = V.size.length, ms = Math.round((n / fps) * 1000), S = this.snd; if (!n || !this.desc) throw new Error('没有画面');
    // 编码器可能先吐后面的帧（双向预测）：显示次序和存放次序差多少，逐帧写明
    const p0 = Math.min(...V.pts.slice(0, 64)), off = V.pts.map((p, i) => p - p0 - i), lag = -Math.min(0, ...chunked(off, Math.min)), ctts = lag ? runs(off.map((v) => (v + lag) * 1000)) : null;
    const stsc = (at) => { const o = []; at.forEach(([k], i) => { if (!o.length || o[o.length - 2] !== k) o.push(i + 1, k, 1); }); return full('stsc', 0, 0, u32(o.length / 3), words(o)); }, stts = (L) => full('stts', 0, 0, u32(L.length / 2), words(L)), stsz = (L) => full('stsz', 0, 0, u32(0, L.length), words(L)), dinf = box('dinf', full('dref', 0, 0, u32(1), full('url ', 0, 1)));
    const trak = (id, d, isV, media) => box('trak', full('tkhd', 0, 3, u32(0, 0, id, 0, d, 0, 0), u16(0, 0, isV ? 0 : 0x100, 0), MATRIX, u32(isV ? w << 16 : 0, isV ? h << 16 : 0)), ...media), edts = (d, from) => box('edts', full('elst', 0, 0, u32(1, d, from, 0x10000)));
    const mdia = (rate, d, kind, label, head, stbl) => box('mdia', full('mdhd', 0, 0, u32(0, 0, rate, d), u16(0x55c4, 0)), full('hdlr', 0, 0, u32(0), enc.encode(kind), u32(0, 0, 0), enc.encode(label), u8(0)), box('minf', head, dinf, box('stbl', ...stbl)));
    const cs = this.color, colr = cs && PRI[cs.primaries] ? box('colr', enc.encode('nclx'), u16(PRI[cs.primaries], TRC[cs.transfer] ?? 1, MAT[cs.matrix] ?? 1), u8(cs.fullRange ? 128 : 0)) : [];
    const avc1 = box('avc1', u8(0, 0, 0, 0, 0, 0), u16(1), u32(0, 0, 0, 0), u16(w, h), u32(0x480000, 0x480000, 0), u16(1), new Uint8Array(32), u16(24, 0xffff), box('avcC', this.desc), colr, box('pasp', u32(1, 1)));
    const make = (base) => {
      const stco = (at) => full('stco', 0, 0, u32(at.length), words(at.map(([, o]) => o + base)));
      const v = trak(1, ms, true, [...(lag ? [edts(ms, lag * 1000)] : []), mdia(fps * 1000, n * 1000, 'vide', 'Video', full('vmhd', 0, 1, u16(0, 0, 0, 0)), [full('stsd', 0, 0, u32(1), avc1), stts([n, 1000]), full('stss', 0, 0, u32(V.key.length), words(V.key)), ...(ctts ? [full('ctts', 0, 0, u32(ctts.length / 2), words(ctts))] : []), stsc(V.at), stsz(V.size), stco(V.at)])]);
      let a = [], ams = 0; if (S) {
        const { size, at } = this.A, tag = (t, b) => join([u8(t, 0x80, 0x80, 0x80, b.length), b]), sum = size.reduce((x, y) => x + y, 0), avg = Math.round((sum * 8 * S.rate) / (size.length * 1024)); ams = Math.round((S.len / S.rate) * 1000);
        const es = tag(3, join([u16(2), u8(0), tag(4, join([u8(0x40, 0x15, 0, 0, 0), u32(avg, avg), tag(5, S.asc)])), tag(6, u8(2))])), mp4a = box('mp4a', u8(0, 0, 0, 0, 0, 0), u16(1), u32(0, 0), u16(S.ch, 16, 0, 0), u32(S.rate * 65536), full('esds', 0, 0, es));
        a = trak(2, ams, false, [edts(ams, S.skip), mdia(S.rate, size.length * 1024, 'soun', 'Sound', full('smhd', 0, 0, u16(0, 0)), [full('stsd', 0, 0, u32(1), mp4a), stts([size.length, 1024]), stsc(at), stsz(size), stco(at)])]);
      }
      const udta = this.name ? box('udta', full('meta', 0, 0, full('hdlr', 0, 0, u32(0), enc.encode('mdirappl'), u32(0, 0), u8(0)), box('ilst', box('\xa9nam', box('data', u32(1, 0), enc.encode(this.name)))))) : [];
      return box('moov', full('mvhd', 0, 0, u32(0, 0, 1000, Math.max(ms, ams), 0x10000), u16(0x100, 0), u32(0, 0), MATRIX, u32(0, 0, 0, 0, 0, 0, 3)), v, a, udta);
    };
    const ftyp = box('ftyp', enc.encode('isom'), u32(0x200), enc.encode('isomiso2avc1mp41')), len = ftyp.length + make(0).length + 8;
    return new Blob([ftyp, make(len), join([u32(this.bytes + 8), enc.encode('mdat')]), ...this.blobs, ...this.parts], { type: 'video/mp4' });
  }
}
/** 上万个数一次铺进函数参数会撑爆栈，分批来 */
function* chunked(L, f) { for (let i = 0; i < L.length; i += 4096) yield f(...L.slice(i, i + 4096)); }
