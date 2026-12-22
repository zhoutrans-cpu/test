// 配音导演表：每句台词怎么念。node audio/film_lines.mjs > lines.json，再交给 voice.py。
// 键 = 镜头/第几句。say 念法（可换同音字、|秒| 为停顿）；carry 垫话：单字句直接合成会发飘，放在长句里念完再切出来；style 见 voice.py。
import { build } from 'esbuild';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path'; import os from 'node:os'; import fs from 'node:fs';
const HERE = path.dirname(fileURLToPath(import.meta.url));

const 闷 = (hz) => [['hp', 140], ['lp', hz], ['peak', 480, 4, 0.9]]; // 从帽子里、猴堆底下传出来
const D = {
  // —— 旁白 = 老猴：在炕头给孙辈讲故事
  '0-1/0': { style: { emotion: '柔', speed: 0.98 } },
  '0-1/1': { style: { emotion: '柔', contour: [[0, 0], [0.5, 1.2], [1, -0.2]], speed: 0.95 } },
  '0-2/0': { say: '女娲补天，|0.25|一块石头，|0.2|点成一颗星。', style: { emotion: '柔' } },
  '0-3/0': { say: '最后剩下一块。|0.45|一松手，|0.15|就灭。', style: { emotion: '柔' } },
  '0-3/1': { say: '她就把它，|0.2|放在了最偏的一座山上。', style: { emotion: '柔' } },
  // —— 第一幕
  '1-1/0': { style: { speed: 0.95, contour: [[0, 0.3], [1, -0.8]] } },
  '1-1/1': { say: '那是灯。|0.25|咱们山上，|0.12|就这一盏。', style: { emotion: '傲', range: 0.95 } },
  '1-2/0': { style: { whisper: 0.12, speed: 0.92, pitch: 0.4, gain: -1.5 } },
  '1-2/1': { carry: '我一直都在，', say: '在。', style: { speed: 1 } },
  '1-2/2': { say: '在哪儿？', style: { emotion: '问', gain: -1 } },
  '1-2/3': { say: '你踩着我尾巴呢。', style: { emotion: '笑', whisper: 0.1, gain: -1 } },
  '1-2/4': { say: '它在抖。|0.4|你在笑。', style: { speed: 0.95 } },
  '1-3/0': { style: { emotion: '问', speed: 1.02 } },
  '1-3/1': { say: '等着，|0.12|给你摘一盏，不走的。', style: { emotion: '傲' } },
  '1-3/2': { say: '就是缺根，杆子。', style: { eq: 闷(1300), gain: 1, speed: 0.95 } },
  // —— 第二幕
  '2-1/0': { say: '上仙，|0.12|要什么？', style: { emotion: '问' } },
  '2-1/1': { say: '杆子。|0.2|要长的。', style: { speed: 1.02 } },
  '2-1/2': { carry: '要多长，', say: '多长？', style: { emotion: '问' } },
  '2-1/3': { say: '够得到天。', style: { emotion: '傲' } },
  '2-2/0': { say: '太大。|0.7|小点儿。', style: {} },
  '2-2/1': { say: '再小点儿。', style: { contour: [[0, 0], [1, 0.8]] } },
  '2-3/0': { say: '你家海，|0.35|飞了。', style: { speed: 0.95, range: 0.85 } },
  '2-3/1': { say: '不碍事。|0.35|飞着，|0.15|好看。', style: { speed: 0.95, range: 0.9 } },
  // —— 第三幕
  '3-1/0': { say: '陛下，|0.3|地上，冒出根棍子。', style: { range: 0.9 } },
  '3-1/1': { style: { range: 0.75 } },
  '3-2/0': { say: '上天来，|0.1|求什么？', style: { emotion: '问' } },
  '3-2/1': { say: '求盏灯，|0.12|不走的。', style: {} },
  '3-2/2': { say: '有。|0.35|先做官。', style: {} },
  '3-2/3': { carry: '这个大了，', say: '大了。', style: { eq: 闷(1500), gain: 1 } },
  '3-2/4': { say: '帽子没错，|0.25|是您小了。', style: { range: 0.95 } },
  '3-3/0': { say: '它们多久，没跑了？', style: { emotion: '问' } },
  '3-3/1': { say: '天马懂规矩，|0.2|从不乱跑。', style: { emotion: '傲', range: 0.9 } },
  '3-4/0': { say: '陛下，|0.3|马，全放了。', style: { range: 0.9 } },
  '3-4/1': { style: { range: 0.75 } },
  '3-4/2': { say: '升他，|0.4|齐天大圣。', style: { range: 0.75 } },
  '3-5/0': { say: '大王！', carry: '你看，', style: { emotion: '惊', shout: 0.25 } },
  // —— 第四幕
  '4-1/0': { say: '这么多灯。', style: { speed: 0.9, breath: 0.12 } },
  '4-1/1': { say: '这是桃。', style: {} },
  '4-1/2': { say: '谁家的？', style: { emotion: '问' } },
  '4-1/3': { say: '天上的东西，|0.25|哪有主人。', style: { emotion: '傲', range: 0.92 } },
  '4-2/0': { say: '这颗最亮，|0.1|给小的当灯。', style: { emotion: '笑' } },
  '4-3/0': { say: '再吃一颗，|0.15|就回家。', style: { range: 1.05 } },
  '4-3/1': { say: '够到了。', style: { whisper: 0.15, speed: 0.92, gain: -1 } },
  '4-4/0': { say: '怪了。|0.6|这颗，|0.3|有股，家里的味道。', style: { speed: 0.94 } },
  '4-5/0': { say: '陛下，|0.3|桃，都没了。', style: { range: 0.9 } },
  '4-5/1': { style: { range: 0.75 } },
  '4-5/2': { say: '您那颗，|0.45|也没了。', style: { range: 0.85, speed: 0.95 } },
  '4-5/3': { carry: '传旨，', say: '发兵。', style: { range: 0.8, gain: 0.5 } },
  // —— 第五幕
  '5-1/0': { say: '站齐了！|0.25|别让他跑！', style: { emotion: '呐喊', shout: 0.55 } },
  '5-1/1': { say: '让让，|0.3|我回家。', style: { range: 0.95, speed: 0.95 } },
  '5-3/0': { say: '此战，|0.3|天兵大胜。', style: { range: 0.9 } },
  '5-4/0': { say: '谁让你们，|0.25|站这么齐的。', style: { range: 0.85, speed: 0.95 } },
  '5-6/0': { say: '那颗，|0.4|在笑。', style: { range: 0.9 } },
  '5-7/0': { say: '就为，一颗桃？', style: { emotion: '问', range: 0.9 } },
  '5-7/1': { say: '家里小的，|0.35|怕黑。', style: { speed: 0.9, range: 0.85, breath: 0.12, gain: -1 } },
  '5-8/0': { say: '关上。|0.5|漏风。', style: { speed: 0.85, range: 0.8, whisper: 0.12, breath: 0.15, gain: -1.5 } },
  '5-8/1': { say: '越压越亮，|0.3|就差，一口劲。', style: { emotion: '柔' } },
  '5-9/0': { say: '你的眼睛。', style: { emotion: '惊', range: 0.9 } },
  '5-9/1': { say: '烟熏的。', style: { speed: 0.98 } },
  '5-10/0': { say: '请留步。', style: { range: 1 } },
  '5-10/1': { say: '请留步。', style: { range: 1 } },
  '5-10/2': { say: '请留步。', style: { range: 1 } },
  '5-11/0': { say: '陛下，|0.3|他，打上来了。', style: { range: 0.9 } },
  '5-11/1': { style: { range: 0.75 } },
  // —— 第六幕：笑停在半空
  '6-1/0': { say: '这儿高。|0.35|我瞧瞧，我家小的。', style: { emotion: '笑' } },
  '6-2/0': { say: '灯呢？', style: { whisper: 0.3, speed: 0.88, range: 0.8, gain: -3 } },
  '6-3/0': { say: '大圣，|0.45|那颗桃。', style: { range: 0.8, speed: 0.9, contour: [[0, 0], [1, -0.6]] } },
  '6-4/0': { say: '大王，|0.3|你还在吗？', style: { whisper: 0.25, speed: 0.85, range: 0.85, breath: 0.2, gain: -2.5 } },
  '6-5/0': { say: '这些灯，|0.3|是谁家的？', style: { speed: 0.9, range: 0.8 } },
  '6-5/1': { say: '朕，|0.35|只管亮的地方。', style: { range: 0.75 } },
  '6-5/2': { say: '暗的地方呢？', style: { speed: 0.9, range: 0.8 } },
  '6-5/3': { say: '是朕。', style: { range: 0.7, speed: 0.9, contour: [[0, 0], [1, -0.8]] } },
  '6-6/0': { say: '让让。|0.55|你坐在，人家灯上了。', style: { speed: 0.88, range: 0.8 } },
  '6-7/0': { say: '都回家去。', style: { speed: 0.95, range: 0.95 } },
  '6-8/0': { say: '陛下，|0.35|天，黑了。', style: { range: 0.8, speed: 0.92 } },
  '6-8/1': { style: { range: 0.75, speed: 0.95 } },
  '6-9/0': { say: '这颗底下，|0.3|也有个小的。', style: { speed: 0.88, range: 0.8, breath: 0.15, gain: -1.5 } },
  // —— 第七幕：很静
  '7-1/0': { say: '你找什么？', style: {} },
  '7-1/1': { say: '一盏，没主的灯。', style: { speed: 0.94, range: 0.9 } },
  '7-1/2': { say: '找到了，|0.35|归你。', style: {} },
  '7-3/0': { say: '没有。', style: { speed: 0.88, range: 0.75, breath: 0.2, gain: -2 } },
  '7-4/0': { say: '找到了？', style: { contour: [[0, 0], [1, 1]] } },
  '7-4/1': { say: '找到了。|0.4|小了点，|0.25|照不到家。', style: { speed: 0.92, range: 0.88 } },
  '7-4/2': { say: '压着，|0.3|就亮。', style: {} },
  '7-4/3': { say: '压多久？', style: { range: 0.9 } },
  '7-4/4': { say: '五百年。', style: { speed: 0.95 } },
  '7-5/0': { say: '我坐不住。|0.6|你压紧点。', style: { speed: 0.9, range: 0.85 } },
  '7-6/0': { say: '大王？', carry: '是不是，', style: { emotion: '问', whisper: 0.12, gain: -1.5 } },
  '7-6/1': { carry: '我一直都在，', say: '在。', style: { speed: 0.94, range: 0.85, gain: -1 } },
  '7-6/2': { say: '灯，|0.5|是我吃的。', style: { speed: 0.86, range: 0.75, breath: 0.18, gain: -1.5 } },
  '7-6/3': { carry: '它甜吗，', say: '甜吗？', style: { contour: [[0, 0], [1, 1]] } },
  '7-6/4': { carry: '它很甜，', say: '甜。', style: { speed: 0.82, range: 0.75, breath: 0.25, tremble: 0.2, gain: -2 } },
  '7-7/0': { say: '他在笑。', style: { speed: 0.92, breath: 0.1, gain: -1 } },
  // —— 尾声
  '8-1/0': { say: '这一压，|0.4|五百年。', style: { emotion: '柔' } },
  '8-1/1': { say: '这盏灯，|0.4|没走。', style: { emotion: '柔' } },
  '8-2/0': { say: '这山，|0.2|怎么是热的？', style: { emotion: '问' } },
  '8-2/1': { say: '里头有人。', style: { rasp: 0.5, speed: 0.92 } },
  '8-2/2': { say: '不出来，走走？', style: { emotion: '问', range: 0.95 } },
  '8-2/3': { say: '一走，|0.3|家里就黑了。', style: { rasp: 0.46, speed: 0.9, range: 0.9 } },
  '8-3/0': { say: '手里，是什么？', style: { emotion: '问' } },
  '8-3/1': { say: '桃核。|0.45|五百年，|0.3|没敢看。', style: { rasp: 0.42, speed: 0.88, range: 0.85, breath: 0.12 } },
  '8-5/0': { say: '我往西走，|0.3|缺盏灯。', style: {} },
  '8-5/1': { say: '会走的，|0.3|要不要？', style: { range: 0.95, speed: 0.95, contour: [[0, 0.6], [0.6, 0], [1, 0.4]] } },
  '8-6/0': { say: '够不到。', style: { speed: 0.95 } },
  '8-6/1': { say: '不用够。|0.5|挥挥手。', style: { emotion: '柔' } },
  '8-8/0': { say: '悟空，|0.2|你还在吗？', style: { emotion: '问', gain: -1 } },
  '8-8/1': { carry: '我一直都在，', say: '在。', style: { speed: 1 } },
  '8-8/2': { say: '您踩着我尾巴呢。', style: { emotion: '笑', gain: -0.5 } },
};
// 剧本里的名字 → 选角表里的名字
const CAST = { 悟空: '孙悟空', 龙王: '东海龙王', 仙官: '仙官甲' };
const WHO = { '5-10/1': '仙官乙', '5-10/2': '仙官丙' };

const out = path.join(os.tmpdir(), `dntg_script_${process.pid}.mjs`);
await build({ entryPoints: [path.join(HERE, '../src/script.js')], bundle: true, format: 'esm', outfile: out, logLevel: 'error' });
const { SHOTS } = await import(pathToFileURL(out)); fs.unlinkSync(out);
const L = [], used = new Set();
for (const s of SHOTS) s.lines.forEach((l, i) => { const id = `${s.id}/${i}`, d = D[id] || {}; if (D[id]) used.add(id); else console.error('没有导演说明:', id, l.text); L.push({ id: id.replace('/', '_'), who: WHO[id] || CAST[l.who] || l.who, text: l.text, ...d }); });
for (const k of Object.keys(D)) if (!used.has(k)) console.error('多出来的导演说明:', k);
process.stdout.write(JSON.stringify(L, null, 1));
