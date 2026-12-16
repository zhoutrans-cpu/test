// 各出戏共用的剧本工具：排时间轴、按时间找镜头、导出 Markdown。

// who 为空串表示旁白
export const L = (at, dur, who, text) => ({ at, dur, who, text });

const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** 给每个镜头排上起始时间，给每一幕标出首尾；返回总时长与查找函数。 */
export function compile(ACTS, SHOTS) {
  let acc = 0;
  for (const s of SHOTS) { s.start = acc; acc += s.dur; }
  ACTS.forEach((a, i) => {
    const mine = SHOTS.filter((s) => s.act === i);
    a.start = mine[0].start; a.end = mine[mine.length - 1].start + mine[mine.length - 1].dur;
    mine[0].first = true; mine[mine.length - 1].last = true;
  });
  const shotAt = (T) => {
    let lo = 0, hi = SHOTS.length - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (SHOTS[m].start <= T) lo = m; else hi = m - 1; }
    return SHOTS[lo];
  };
  return { TOTAL: acc, shotAt };
}

export function markdown({ TITLE, SUBTITLE, FORM, CAST, ACTS, SHOTS, TOTAL }) {
  const out = [`# ${TITLE} · ${SUBTITLE}`, '', `> 分镜剧本 · ${FORM}${FORM.endsWith('）') ? '' : ' '}· ${SHOTS.length} 个镜头 · 全长 ${fmt(TOTAL)}`, '', '## 人物', ''];
  for (const [n, d] of CAST) out.push(`- **${n}**：${d}`);
  ACTS.forEach((a, i) => {
    out.push('', `## ${a.no} · ${a.title}`, '', `*${fmt(a.start)} – ${fmt(a.end)}*`, '');
    for (const s of SHOTS.filter((x) => x.act === i)) {
      out.push(`### 镜 ${s.id}　${s.size}　${s.dur} 秒`, '', s.desc, '');
      for (const l of s.lines) out.push(l.who ? `> **${l.who}**：${l.text}` : `> *（旁白）${l.text}*`, '');
      if (s.place) out.push(`*字卡：${s.place}*`, '');
      if (s.end) out.push('*字卡：完*', '');
    }
  });
  return out.join('\n').replace(/\n{3,}/g, '\n\n') + '\n';
}
