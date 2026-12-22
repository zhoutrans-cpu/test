// 姿态库：全剧组共用的“身段”。每个姿态都是一小段数据，语言见《制作约定》4.3；没写的参数取默认（自然站立）。
// 约定：hips/leg 的单位是腿长，arm 的单位是臂长（space:'head' 时原点是头心、单位是半个头高，抓耳、搭凉棚这类跟脸有关的手势用它，大头小头都对得准）；[外,上,前]；角度制。base 继承另一个姿态；取用时名字后加 ~ 得到左右镜像。
// 写姿态的原则：重心压在一只脚上、骨盆与肩线反向倾斜（contrapposto）、身体走 S 形或一条大对角线、两只手永远不对称。

export const POSES = {
  // —— 站
  stand: {}, // 默认：见 actor.js 的 DEFAULT，已经是略带重心偏移的稍息
  neutral: { hips: [0, -0.01, 0], lean: [0, 0, 0], spine: [2, 0, 0], head: [0, 0, 0], armL: { p: [0.24, -0.93, 0.08] }, armR: { p: [0.24, -0.93, 0.08] }, legL: { p: [0.02, 0, 0], foot: [0, 8] }, legR: { p: [0.02, 0, 0], foot: [0, 8] } },
  proud: { // 双手叉腰，挺胸，下巴微抬
    hips: [0.13, -0.035, 0.05], lean: [-7, 6, -7], spine: [-7, -8, 11], head: [-7, 12, -8],
    armL: { p: [0.1, -0.64, 0.12], pole: [1, 0.05, -0.55], fingers: [-0.45, -0.75, 0.42], palm: [-0.8, 0.35, -0.3], hand: 'fist' }, armR: { p: [0.1, -0.64, 0.12], pole: [1, 0.05, -0.55], fingers: [-0.45, -0.75, 0.42], palm: [-0.8, 0.35, -0.3], hand: 'fist' },
    clavL: [4, -6], clavR: [4, -6],
    legL: { p: [0.02, 0, -0.03], foot: [0, 10] }, legR: { p: [0.34, 0, 0.16], foot: [0, 32] }, tail: { lift: 62, curl: 170, side: 18 },
  },
  relaxed: { // 单手叉腰，另一手垂着，重心全在左脚
    hips: [0.17, -0.03, 0.02], lean: [-3, 8, -9], spine: [2, -10, 13], head: [2, 10, -7],
    armL: { p: [0.1, -0.64, 0.12], pole: [1, 0.05, -0.55], fingers: [-0.45, -0.75, 0.42], palm: [-0.8, 0.35, -0.3], hand: 'fist' }, armR: { p: [0.18, -0.9, 0.16], hand: 'relax' },
    legL: { p: [0, 0, 0], foot: [0, 8] }, legR: { p: [0.3, 0, 0.24], foot: [0, 28] }, tail: { lift: 20, curl: 150, side: -25 },
  },
  // —— 戒备与持械
  guard: { // 猫腰戒备：低重心，前手探、后手护
    hips: [0, -0.32, -0.08], lean: [34, -24, 0], spine: [22, 10, 0], head: [-34, 16, 6],
    armL: { p: [0.18, -0.36, 0.72], pole: [0.8, -0.7, -0.2], roll: 55, hand: 'claw' }, armR: { p: [0.36, -0.5, 0.18], pole: [1, -0.1, -0.7], roll: 40, hand: 'claw' },
    legL: { p: [0.22, 0, 0.5], foot: [0, 14] }, legR: { p: [0.26, 0, -0.42], foot: [22, 42] }, tail: { lift: 55, curl: 120, side: 30 },
  },
  fists: { // 拳架：丁八步，前拳齐眉后拳护心
    hips: [-0.04, -0.24, -0.06], lean: [8, -42, 0], spine: [10, 8, 0], head: [-4, 34, 0],
    armL: { p: [0.08, -0.1, 0.66], pole: [0.5, -0.9, 0], roll: 20, hand: 'fist' }, armR: { p: [-0.06, -0.28, 0.36], pole: [0.8, -0.8, -0.2], roll: 10, hand: 'fist' },
    legL: { p: [0.06, 0, 0.5], foot: [0, 6] }, legR: { p: [0.2, 0, -0.42], foot: [14, 52] }, tail: { lift: 48, curl: 150, side: -20 },
  },
  ready: { // 持棍起手式：弓步侧身，棍子一条大对角线，前手前指棍身
    hips: [0.06, -0.36, 0.1], lean: [10, -46, 4], spine: [2, 14, -8], head: [-6, 40, 6],
    armR: { p: [0.42, -0.16, -0.62], space: 'root', pole: [0.8, -0.5, -0.8], hand: 'grip' }, armL: { p: [0.05, -0.12, 0.8], pole: [0.6, -0.8, 0], hand: 'grip' },
    aim: [-0.42, 0.3, 0.86], grip: 0.3, two: 0.6,
    legL: { p: [0.06, 0, 0.74], foot: [0, 4] }, legR: { p: [0.18, 0, -0.62], foot: [6, 58] }, tail: { lift: 50, curl: 130, side: 25 },
  },
  salute_staff: { // 收棍立定：棍贴臂后竖立，一手前伸请招
    hips: [-0.1, -0.05, 0], lean: [-2, -18, 5], spine: [-3, 6, -8], head: [0, 14, 4],
    armR: { p: [0.34, -0.72, -0.2], pole: [0.8, 0, -1], hand: 'grip' }, aim: [0.12, 1, -0.16], grip: 0.4,
    armL: { p: [0.12, -0.02, 0.82], pole: [0.6, -0.9, 0], fingers: [0, 0.75, 0.6], palm: [-0.15, -0.5, 0.85], hand: 'flat' },
    legL: { p: [0.05, 0, 0.42], foot: [8, 8] }, legR: { p: [0.05, 0, -0.06], foot: [0, 30] },
  },
  chopUp: { // 举棍过顶蓄劲：反弓，棍梢甩在身后
    hips: [0, -0.2, -0.16], lean: [-14, -26, 0], spine: [-24, -12, 0], head: [14, 28, 0],
    armR: { p: [-0.06, 0.82, 0.02], space: 'root', pole: [1, 0.2, 0.7], hand: 'grip' }, armL: { p: [-0.1, 0.8, 0.2], space: 'root', pole: [0.8, 0, 0.8], hand: 'grip' },
    aim: [0.12, -0.12, -1], grip: 0.24, two: 0.08,
    legL: { p: [0.08, 0.06, 0.46], foot: [-8, 6] }, legR: { p: [0.18, 0, -0.34], foot: [0, 46] }, tail: { lift: -10, curl: 60 },
  },
  chop: { // 劈：弓步到底，躯干一起砸下去
    hips: [0.02, -0.46, 0.26], lean: [34, -12, 0], spine: [30, -4, 0], head: [-40, 8, 0],
    armR: { p: [-0.2, -0.32, 0.78], space: 'root', pole: [1, -0.1, 0], hand: 'grip' }, armL: { p: [-0.12, -0.52, 0.52], space: 'root', pole: [1, -0.2, 0], hand: 'grip' },
    aim: [-0.06, -0.2, 1], grip: 0.24, two: 0.08,
    legL: { p: [0.1, 0, 0.86], foot: [0, 6] }, legR: { p: [0.2, 0, -0.68], foot: [38, 26] }, tail: { lift: 78, curl: 60 },
  },
  sweepBack: { // 横扫蓄势：上身拧到背后，下盘不动
    hips: [-0.12, -0.42, -0.06], lean: [16, -44, 0], spine: [12, -46, -8], head: [-6, 78, 0],
    armR: { p: [0.62, -0.2, -0.52], space: 'root', pole: [0.4, -0.8, -0.6], hand: 'grip' }, armL: { p: [-0.5, -0.24, 0.12], space: 'root', hand: 'grip' },
    aim: [0.42, 0.1, -0.9], grip: 0.26, two: 0.06,
    legL: { p: [0.34, 0, 0.34], foot: [0, 20] }, legR: { p: [0.42, 0, -0.26], foot: [0, 50] }, tail: { lift: 20, curl: 60, side: 50 },
  },
  sweep: { // 横扫到位：大马步，棍甩到左侧平出
    hips: [0.16, -0.52, 0.06], lean: [18, 34, 10], spine: [10, 40, 10], head: [-10, -32, -8],
    armR: { p: [-0.42, -0.28, 0.72], space: 'root', pole: [1, 0.2, 0.2], hand: 'grip' }, armL: { p: [0.5, -0.36, 0.3], space: 'root', pole: [0.6, -0.7, -0.4], hand: 'grip' },
    aim: [-0.92, -0.08, 0.42], grip: 0.26, two: 0.07,
    legL: { p: [0.62, 0, 0.2], foot: [0, 40] }, legR: { p: [0.62, 0, -0.16], foot: [16, 24] }, tail: { lift: 24, curl: 40, side: -60 },
  },
  uppercut: { // 挑：自下而上，全身拔起，一条冲天对角线
    hips: [0.1, -0.05, 0.16], lean: [-10, 20, -6], spine: [-20, 18, 8], head: [-24, -10, 0],
    armR: { p: [0.02, 0.62, 0.6], space: 'root', pole: [1, -0.4, 0.1], hand: 'grip' }, armL: { p: [0.2, 0.12, 0.4], space: 'root', pole: [1, -0.6, -0.2], hand: 'grip' },
    aim: [-0.24, 0.88, 0.5], grip: 0.3, two: 0.08,
    legL: { p: [0.08, 0, 0.42], foot: [30, 10] }, legR: { p: [0.14, 0.02, -0.36], foot: [52, 20] }, tail: { lift: -30, curl: -20 },
  },
  thrustBack: { // 刺，收
    hips: [-0.06, -0.34, -0.24], lean: [6, -58, 0], spine: [4, -16, 0], head: [-2, 66, 0],
    armR: { p: [0.36, -0.36, -0.42], space: 'root', pole: [0.6, 0.4, -1], hand: 'grip' }, armL: { p: [-0.18, -0.24, 0.5], space: 'root', pole: [0.6, -0.8, 0], hand: 'grip' },
    aim: [-0.1, 0.1, 1], grip: 0.16, two: 0.5,
    legL: { p: [0.06, 0, 0.5], foot: [-6, 6] }, legR: { p: [0.2, 0, -0.5], foot: [0, 60] }, tail: { lift: 40, curl: 120, side: 20 },
  },
  thrust: { // 刺：全身成一支箭
    hips: [0, -0.4, 0.3], lean: [20, -22, 0], spine: [12, 46, 0], head: [-28, -20, 0],
    armR: { p: [-0.24, 0.02, 0.97], space: 'root', pole: [0.8, -0.8, 0], hand: 'grip' }, armL: { p: [0.6, 0.16, -0.66], space: 'root', pole: [0.2, 0.6, -0.6], fingers: [0.6, 0.3, -0.7], palm: [0.5, 0.5, 0.6], hand: 'flat' },
    aim: [-0.04, 0.04, 1], grip: 0.12,
    legL: { p: [0.08, 0, 0.8], foot: [0, 4] }, legR: { p: [0.16, 0, -0.62], foot: [30, 40] }, tail: { lift: 12, curl: 10 },
  },
  shoulder: { // 扛棍：吊儿郎当，棍横在肩后，手搭棍梢
    hips: [-0.16, -0.04, 0.03], lean: [-4, -10, 9], spine: [-2, 14, -13], head: [2, -16, 9],
    armR: { p: [0.12, -0.08, 0.46], pole: [0.7, -1, 0], hand: 'grip' }, aim: [-0.06, 0.3, -0.95], grip: 0.28,
    armL: { p: [0.32, -0.6, 0.06], pole: [1, 0, -0.5], fingers: [-0.45, -0.75, 0.42], palm: [-0.8, 0.35, -0.3], hand: 'fist' },
    legR: { p: [0, 0, 0], foot: [0, 10] }, legL: { p: [0.32, 0, 0.26], foot: [0, 30] }, tail: { lift: 30, curl: 190, side: 20 },
  },
  lean_staff: { // 拄棍而立：身体重量交给棍子，一腿交叉点地
    hips: [-0.2, -0.05, 0], lean: [0, 12, 11], spine: [6, -10, -4], head: [4, -4, 10],
    armR: { p: [0.42, 0.04, 0.5], pole: [0.8, -1, 0], hand: 'grip' }, aim: [-0.14, 1, -0.05], plant: 1,
    armL: { p: [0.1, -0.64, 0.12], pole: [1, 0.05, -0.55], fingers: [-0.45, -0.75, 0.42], palm: [-0.8, 0.35, -0.3], hand: 'fist' },
    legR: { p: [0, 0, 0.02], foot: [0, 12] }, legL: { p: [-0.3, 0, 0.2], pole: [0.5, 0, 1], foot: [48, 10] }, tail: { lift: 34, curl: 160, side: 24 },
  },
  crane: { // 金鸡独立：提膝亮相，举棍过头
    hips: [-0.12, 0, 0.02], lean: [-4, 28, 5], spine: [-6, 12, -9], head: [2, -46, 4],
    armR: { p: [0.38, 0.8, 0.02], pole: [1, 0.1, 0.1], hand: 'grip' }, aim: [-1, 0.22, 0.16], grip: 0.5,
    armL: { p: [0.62, -0.08, 0.52], pole: [0.4, -0.9, 0], fingers: [0.35, 0.8, 0.4], palm: [0.4, -0.5, 0.75], hand: 'flat' },
    legR: { p: [-0.1, 0, 0], foot: [0, 24] }, legL: { p: [-0.1, 0.5, 0.26], pole: [0.35, 0.3, 1], foot: [42, 0], air: 1 }, tail: { lift: 66, curl: 210, side: -14 },
  },
  spin: { // 舞花：双手胸前，马步
    hips: [0, -0.3, 0], lean: [8, 14, 0], spine: [6, 10, 0], head: [-6, -16, 0],
    armR: { p: [-0.05, -0.12, 0.72], pole: [1, -0.6, 0], hand: 'grip', roll: 60 }, armL: { p: [0.62, -0.1, 0.38], pole: [0.6, -0.8, -0.2], fingers: [0.5, 0.75, 0.3], palm: [0.4, -0.4, 0.8], hand: 'flat' },
    legL: { p: [0.36, 0, 0.16], foot: [0, 26] }, legR: { p: [0.36, 0, -0.12], foot: [0, 32] },
  },
  hurl: { // 掷：满弓
    hips: [-0.08, -0.16, -0.16], lean: [-10, -62, 6], spine: [-10, -18, -10], head: [2, 70, 0],
    armR: { p: [0.5, 0.42, -0.66], space: 'root', pole: [0.4, -0.2, -1], hand: 'grip' }, aim: [-0.2, 0.3, 1], grip: 0.45,
    armL: { p: [0.1, 0.34, 0.84], space: 'root', pole: [0.8, -0.6, 0], hand: 'palm' },
    legL: { p: [0.08, 0.1, 0.62], foot: [-18, 4] }, legR: { p: [0.14, 0, -0.28], foot: [0, 60] }, tail: { lift: -6, curl: 80, side: 30 },
  },
  // —— 空中
  crouchJump: { // 起跳前压缩
    hips: [0, -0.62, -0.1], lean: [44, 0, 0], spine: [26, 0, 0], head: [-44, 0, 0],
    armL: { p: [0.36, -0.56, -0.6], space: 'root', pole: [0.6, 0.6, -0.8], hand: 'fist' }, armR: { p: [0.36, -0.56, -0.6], space: 'root', pole: [0.6, 0.6, -0.8], hand: 'fist' },
    legL: { p: [0.14, 0, 0.16], foot: [10, 16] }, legR: { p: [0.14, 0, -0.1], foot: [18, 16] }, tail: { lift: 6, curl: 30 },
  },
  leap: { // 蹬跃：一腿高提，一腿拖直，双手撑开
    lift: 0.05, hips: [0, 0, 0], lean: [30, -16, -4], spine: [-20, 30, 6], head: [-22, -16, 0],
    armL: { p: [0.26, 0.42, 0.78], pole: [0.8, -0.8, 0], hand: 'claw' }, armR: { p: [0.56, -0.02, -0.72], pole: [0.4, 0.3, -1], hand: 'grip' },
    legL: { p: [0.06, 0.52, 0.5], foot: [34, 6], air: 1 }, legR: { p: [0.12, 0.3, -0.92], foot: [60, 10], air: 1 }, tail: { lift: -6, curl: 30 },
  },
  leapChop: { // 凌空举棍：身体反弓成一张弓
    lift: -0.3, hips: [0, 0, 0], lean: [-6, -10, 0], spine: [-30, -10, 0], head: [22, 16, 0],
    armR: { p: [0, 0.86, -0.16], space: 'root', pole: [1, 0.2, 0.6], hand: 'grip' }, armL: { p: [-0.06, 0.84, 0.04], space: 'root', pole: [1, 0, 0.7], hand: 'grip' },
    aim: [0.16, -0.3, -0.94], grip: 0.24, two: 0.08,
    legL: { p: [0.12, 0.5, 0.34], foot: [36, 0], air: 1 }, legR: { p: [0.16, 0.42, -0.56], foot: [55, 0], air: 1 }, tail: { lift: -40, curl: 50 },
  },
  tuck: { // 团身翻滚：配合 flip([度,0,0])
    lift: -0.35, hips: [0, 0, 0], lean: [16, 0, 0], spine: [76, 0, 0], head: [40, 0, 0],
    armL: { p: [0.0, -0.5, 0.42], space: 'root', pole: [1, 0.2, 0], fingers: [-0.8, -0.5, 0.2], palm: [-0.2, 0, -1], hand: 'grip' }, armR: { p: [0.0, -0.5, 0.42], space: 'root', pole: [1, 0.2, 0], fingers: [-0.8, -0.5, 0.2], palm: [-0.2, 0, -1], hand: 'grip' },
    legL: { p: [0.04, 0.78, 0.36], pole: [0.25, 1, 0.8], foot: [40, 0], air: 1 }, legR: { p: [0.04, 0.72, 0.4], pole: [0.25, 1, 0.8], foot: [40, 0], air: 1 }, tail: { lift: -40, curl: -170 },
  },
  cloud: { // 腾云站立：前后脚踩云，侧身迎风，背手
    hips: [0.02, -0.15, -0.02], lean: [8, -38, 2], spine: [-10, 14, -4], head: [2, 30, 0],
    armR: { p: [0.26, -0.72, -0.34], pole: [1, 0, -0.8], hand: 'grip' }, armL: { p: [0.44, -0.62, 0.36], pole: [0.8, 0, -0.6], roll: 40, hand: 'palm' },
    legL: { p: [0.08, 0, 0.42], foot: [0, 8] }, legR: { p: [0.12, 0, -0.3], foot: [0, 50] }, tail: { lift: 10, curl: 60 },
  },
  surf: { // 腾云疾飞：低身冲浪，手前指
    hips: [0, -0.42, -0.04], lean: [30, -50, 0], spine: [12, 12, 0], head: [-26, 44, 0],
    armL: { p: [0.02, 0.02, 0.92], space: 'root', pole: [0.8, -0.8, 0], hand: 'point', roll: 60 }, armR: { p: [0.52, -0.2, -0.66], space: 'root', pole: [0.4, 0.6, -0.6], hand: 'grip' }, aim: [0.2, 0.34, -0.92], grip: 0.42,
    legL: { p: [0.06, 0, 0.6], foot: [0, 10] }, legR: { p: [0.14, 0, -0.56], foot: [0, 62] }, tail: { lift: 6, curl: 20 },
  },
  dive: { // 俯冲：头朝下前方，一臂开路，双腿拖成流线
    lift: 0.4, hips: [0, 0, 0], lean: [128, 0, 0], spine: [-16, 14, 0], head: [-46, 0, 0],
    armL: { p: [0.58, -0.5, -0.36], pole: [0.4, 0.2, -1], hand: 'fist' }, armR: { p: [-0.04, 0.97, 0.1], pole: [1, 0, 0.2], hand: 'fist' },
    legL: { p: [0.04, 1.6, -0.76], pole: [0.2, -1, -0.4], foot: [66, 0], air: 1 }, legR: { p: [0.06, 1.34, -0.42], pole: [0.2, -1, 0.1], foot: [66, 0], air: 1 }, tail: { lift: -70, curl: 24 },
  },
  fly: { // 平飞/游
    lift: -0.2, hips: [0, 0, 0], lean: [72, 0, 0], spine: [-10, 0, 0], head: [-42, 0, 0],
    armL: { p: [0.72, -0.36, 0.2], pole: [0.2, 0.2, -1], hand: 'flat' }, armR: { p: [0.72, -0.36, 0.2], pole: [0.2, 0.2, -1], hand: 'flat' },
    legL: { p: [0.06, 0.78, -0.92], pole: [0.2, -1, 0], foot: [62, 0], air: 1 }, legR: { p: [0.06, 0.66, -0.9], pole: [0.2, -1, 0], foot: [62, 0], air: 1 }, tail: { lift: -58, curl: 40 },
  },
  float: { // 失重漂浮：四肢松开，一膝微屈
    lift: 0, hips: [0, 0, 0], lean: [-14, 12, 6], spine: [20, -8, -8], head: [6, 8, 10],
    armL: { p: [0.72, -0.02, 0.46], pole: [0.5, -0.8, -0.3], hand: 'relax', wrist: [28, 0] }, armR: { p: [0.6, -0.4, 0.4], pole: [0.8, -0.4, -0.5], hand: 'relax', wrist: [28, 0] },
    legL: { p: [0.08, 0.44, 0.3], foot: [38, 6], air: 1 }, legR: { p: [0.18, 0.16, -0.32], foot: [46, 10], air: 1 }, tail: { lift: 0, curl: 120, side: 30 },
  },
  fall: { // 坠落：背朝下，四肢向上散开
    lift: -0.2, hips: [0, 0, 0], lean: [-72, 16, 10], spine: [16, 0, 0], head: [-22, 14, 0],
    armL: { p: [0.68, 0.3, 0.6], pole: [0.4, -0.6, -0.6], hand: 'palm' }, armR: { p: [0.5, 0.62, 0.42], pole: [0.8, -0.4, -0.2], hand: 'claw' },
    legL: { p: [0.18, 1.32, 0.62], pole: [0.2, 1, 0], foot: [30, 0], air: 1 }, legR: { p: [0.26, 0.96, 0.86], pole: [0.2, 1, 0], foot: [30, 0], air: 1 }, tail: { lift: 40, curl: 60 },
  },
  land: { // 落地三点式：一手撑地，一手后扬
    hips: [0, -0.7, -0.06], lean: [44, -14, -6], spine: [26, -6, -8], head: [-46, 14, 0],
    armL: { p: [0.18, -0.02, 0.62], space: 'ground', pole: [1, 0.2, -0.3], fingers: [0.1, -0.35, 1], palm: [0, -1, -0.3], hand: 'palm' },
    armR: { p: [0.78, 0.2, -0.5], space: 'root', pole: [0.3, 0.4, -1], hand: 'grip' }, aim: [0.78, 0.5, -0.36], grip: 0.3,
    legL: { p: [0.2, 0, 0.32], foot: [0, 22] }, legR: { p: [0.4, 0, -0.52], foot: [58, 26] }, tail: { lift: 60, curl: 40, side: 20 },
  },
  kick: { // 飞踢：横身，踢腿与躯干成一条线
    lift: 0.05, hips: [0, 0, 0], lean: [0, 72, 46], spine: [6, -8, -10], head: [0, -56, -16],
    armL: { p: [0.2, -0.5, 0.5], pole: [0.8, -0.6, 0], hand: 'fist' }, armR: { p: [0.72, -0.5, -0.16], pole: [0.3, 0.3, -1], hand: 'fist' },
    legR: { p: [-0.1, 1.16, 1.0], pole: [0.6, 1, 0], foot: [-10, 0], air: 1 }, legL: { p: [0.06, 0.5, 0.1], pole: [1, 0.6, 0.8], foot: [40, 0], air: 1 }, tail: { lift: 10, curl: 40 },
  },
  // —— 坐、蹲、跪
  throne: { // 坐王座：斜靠，一腿踏座沿，一手支颐
    hips: [0.02, -0.5, -0.2], lean: [-16, 4, -9], spine: [4, 6, 15], head: [8, -6, -12],
    armR: { p: [0.56, -0.44, 0.52], pole: [0.8, -0.2, -1], fingers: [0.1, -0.4, 1], palm: [-0.2, -1, -0.2], hand: 'relax' },
    armL: { p: [0.75, -0.95, 0.45], space: 'head', pole: [0.6, -1, 0], fingers: [-0.4, 0.8, -0.1], palm: [-0.5, -0.2, -0.8], hand: 'fist' },
    legL: { p: [0.34, 0.4, 0.34], pole: [0.5, 0.6, 0.6], foot: [0, 20] }, legR: { p: [0.26, 0, 0.4], foot: [0, 26] }, tail: { lift: 20, curl: 120, side: -40 },
  },
  sit: { // 端坐：两脚着地，双手按膝
    hips: [0, -0.5, -0.2], lean: [-4, 0, 0], spine: [4, 0, 0], head: [2, 0, 0],
    armL: { p: [0.14, -0.58, 0.56], pole: [1, 0.1, -0.3], fingers: [-0.3, -0.35, 0.9], palm: [0, -1, -0.3], hand: 'relax' }, armR: { p: [0.14, -0.58, 0.56], pole: [1, 0.1, -0.3], fingers: [-0.3, -0.35, 0.9], palm: [0, -1, -0.3], hand: 'relax' },
    legL: { p: [0.3, 0, 0.36], foot: [0, 24] }, legR: { p: [0.3, 0, 0.3], foot: [0, 24] }, tail: { lift: 10, curl: 120, side: 40 },
  },
  lotus: { // 盘腿坐
    hips: [0, -0.9, 0], lean: [-4, 0, 0], spine: [2, 0, 0], head: [2, 0, 0],
    armL: { p: [0.24, -0.66, 0.42], pole: [1, -0.1, -0.4], fingers: [0.1, -0.1, 1], palm: [0.1, 1, 0.1], hand: 'pinch' }, armR: { p: [0.24, -0.66, 0.42], pole: [1, -0.1, -0.4], fingers: [0.1, -0.1, 1], palm: [0.1, 1, 0.1], hand: 'pinch' },
    legL: { p: [-0.42, 0.06, 0.34], pole: [1, 0.05, 0.75], foot: [18, 0], air: 1 }, legR: { p: [-0.34, -0.02, 0.48], pole: [1, 0.05, 0.75], foot: [18, 0], air: 1 }, tail: { lift: 0, curl: 90, side: 60 },
  },
  squat: { // 蹲踞：猴蹲，臂搭膝上
    hips: [0, -0.66, -0.2], lean: [22, 6, 0], spine: [32, -8, 5], head: [-34, 6, -7],
    armL: { p: [0.24, -0.38, 0.72], pole: [0.8, -0.6, -0.1], roll: 40, hand: 'relax' }, armR: { p: [0.02, -0.72, 0.52], pole: [1, -0.1, -0.3], roll: 30, hand: 'relax' },
    legL: { p: [0.3, 0, 0.14], pole: [0.75, 0, 1], foot: [6, 34] }, legR: { p: [0.3, 0, -0.04], pole: [0.75, 0, 1], foot: [22, 34] }, tail: { lift: 24, curl: 170, side: 26 },
  },
  perch: { // 高处蹲望：一手撑地一手搭膝，身体前探
    hips: [0, -0.68, -0.1], lean: [40, -8, 0], spine: [22, 10, 0], head: [-46, 6, 0],
    armL: { p: [0.02, -0.02, 0.4], space: 'ground', pole: [1, 0, -0.4], fingers: [0, -0.5, 0.9], palm: [0, -0.9, -0.5], hand: 'claw' }, armR: { p: [0.1, -0.5, 0.66], pole: [1, -0.4, 0], roll: 40, hand: 'relax' },
    legL: { p: [0.34, 0, 0.06], pole: [0.8, 0, 1], foot: [14, 34] }, legR: { p: [0.26, 0, 0.3], pole: [0.5, 0, 1], foot: [0, 24] }, tail: { lift: 58, curl: 200, side: -20 },
  },
  kneel: { // 单膝跪：抱拳请命另用 salute 的手臂叠加
    hips: [0.02, -0.5, 0], lean: [6, -8, 0], spine: [12, 6, 0], head: [16, 2, 0],
    armL: { p: [0.06, -0.56, 0.58], pole: [1, -0.1, -0.2], fingers: [-0.4, -0.35, 0.8], palm: [0, -1, -0.3], hand: 'relax' }, armR: { p: [0.2, -0.86, 0.3], hand: 'fist' },
    legL: { p: [0.1, 0, 0.44], foot: [0, 8] }, legR: { p: [0.06, 0, -0.44], pole: [0.1, -0.6, 1], foot: [62, 6] }, tail: { lift: -20, curl: 80, side: 20 },
  },
  kneelBoth: { // 双膝跪坐
    hips: [0, -0.62, -0.08], lean: [8, 0, 0], spine: [18, 0, 0], head: [22, 0, 0],
    armL: { p: [0.04, -0.68, 0.42], pole: [1, 0, -0.3], fingers: [-0.5, -0.4, 0.8], palm: [0, -1, -0.2], hand: 'relax' }, armR: { p: [0.04, -0.68, 0.42], pole: [1, 0, -0.3], fingers: [-0.5, -0.4, 0.8], palm: [0, -1, -0.2], hand: 'relax' },
    legL: { p: [0.12, -0.02, -0.36], pole: [0.2, -0.5, 1], foot: [66, 0], air: 0 }, legR: { p: [0.12, -0.02, -0.36], pole: [0.2, -0.5, 1], foot: [66, 0], air: 0 }, tail: { lift: -20, curl: 60, side: 20 },
  },
  bow: { // 叩拜：额头触地
    base: 'kneelBoth', hips: [0, -0.58, -0.14], lean: [66, 0, 0], spine: [40, 0, 0], head: [12, 0, 0],
    armL: { p: [0.1, 0.02, 0.62], space: 'ground', pole: [1, 0.3, -0.2], fingers: [-0.3, 0, 1], palm: [0, -1, 0], hand: 'flat' }, armR: { p: [0.1, 0.02, 0.62], space: 'ground', pole: [1, 0.3, -0.2], fingers: [-0.3, 0, 1], palm: [0, -1, 0], hand: 'flat' },
  },
  // —— 性格
  scratch: { // 抓耳挠腮：缩肩歪头，单脚点着
    hips: [0.1, -0.24, -0.04], lean: [16, 14, -8], spine: [22, -10, 10], head: [-18, -14, -20],
    armR: { p: [1.24, 0.62, 0.08], space: 'head', pole: [1, -0.1, 0.1], fingers: [-0.8, 0.45, -0.25], palm: [-0.5, -0.85, 0], hand: 'claw' }, armL: { p: [0.0, -0.52, 0.34], pole: [1, -0.2, -0.5], fingers: [-0.75, -0.2, -0.3], palm: [-0.3, 0.1, -1], hand: 'claw' },
    clavR: [10, 4],
    legL: { p: [0.14, 0, -0.04], foot: [0, 22] }, legR: { p: [0.16, 0, 0.28], foot: [34, 24] }, tail: { lift: 66, curl: 230, side: 20 },
  },
  lookout: { // 手搭凉棚：探身远望，后手甩在身后
    hips: [0.04, -0.2, 0.14], lean: [16, -20, -2], spine: [6, 10, 4], head: [-16, 14, 2],
    armR: { p: [0.75, 0.42, 1.05], space: 'head', pole: [1, -0.1, 0.2], fingers: [-1, 0.1, 0.05], palm: [0, -0.95, 0.12], hand: 'flat' }, armL: { p: [0.42, -0.62, -0.5], pole: [0.6, 0.2, -1], hand: 'relax' },
    legL: { p: [0.06, 0, 0.5], foot: [0, 8] }, legR: { p: [0.14, 0, -0.42], foot: [34, 30] }, tail: { lift: 40, curl: 170, side: -16 },
  },
  laugh: { // 大笑后仰：挺肚，一手捂腹一手指天外
    hips: [0.04, -0.14, 0.2], lean: [-20, 8, -4], spine: [-14, -6, 8], head: [-26, 0, 10],
    armL: { p: [0.12, -0.66, 0.4], space: 'mid', pole: [1, 0, -0.4], fingers: [-0.9, -0.2, -0.1], palm: [0, 0.1, -1], hand: 'palm' }, armR: { p: [0.1, -0.64, 0.12], pole: [1, 0.1, -0.7], fingers: [-0.5, -0.7, 0.4], palm: [-0.8, 0.3, -0.3], hand: 'fist' },
    clavL: [6, 0], clavR: [6, 0],
    legL: { p: [0.2, 0, 0.12], foot: [0, 26] }, legR: { p: [0.26, 0, 0.02], foot: [0, 34] }, tail: { lift: 30, curl: 120, side: 10 },
  },
  lookup: { // 仰望：身体被头牵着走，手松开垂后
    hips: [0.1, -0.03, 0.06], lean: [-4, 4, -5], spine: [-14, -4, 7], head: [-34, 4, 0],
    armL: { p: [0.22, -0.88, -0.1], hand: 'relax' }, armR: { p: [0.28, -0.86, 0.1], hand: 'relax', roll: -20 },
    legL: { p: [0.02, 0, 0], foot: [0, 10] }, legR: { p: [0.16, 0, -0.26], foot: [26, 22] }, tail: { lift: -30, curl: 60, side: 12 },
  },
  reach: { // 伸手够天：踮脚拔长，从脚尖到指尖一条线
    hips: [0.12, 0.3, 0.1], lean: [-4, 14, -8], spine: [-12, 8, -8], head: [-32, 6, -4],
    armL: { p: [0.02, 0.96, 0.24], pole: [1, 0, 0.3], fingers: [0, 0.95, 0.3], palm: [0, -0.3, 0.9], hand: 'palm' }, armR: { p: [0.4, -0.76, -0.22], pole: [1, 0, -0.8], hand: 'palm' },
    clavL: [10, 4],
    legL: { p: [0, 0, 0.12], foot: [46, 8] }, legR: { p: [0.14, 0.1, -0.4], foot: [60, 16] }, tail: { lift: -10, curl: 60 },
  },
  lift: { // 托举重物：马步撑天
    hips: [0, -0.42, 0.02], lean: [-2, 0, 0], spine: [-8, 4, 0], head: [-26, 0, 0],
    armL: { p: [0.34, 0.76, 0.12], pole: [1, -0.3, 0.3], fingers: [0.35, 0.3, -0.85], palm: [0, 1, 0.3], hand: 'palm' }, armR: { p: [0.34, 0.74, 0.14], pole: [1, -0.3, 0.3], fingers: [0.35, 0.3, -0.85], palm: [0, 1, 0.3], hand: 'palm' },
    clavL: [8, 0], clavR: [8, 0],
    legL: { p: [0.5, 0, 0.14], pole: [0.7, 0, 1], foot: [0, 36] }, legR: { p: [0.5, 0, -0.06], pole: [0.7, 0, 1], foot: [0, 36] }, tail: { lift: -20, curl: 40 },
  },
  push: { // 推山
    hips: [0, -0.34, 0.1], lean: [34, 0, 0], spine: [8, 8, 0], head: [4, 0, 0],
    armL: { p: [0.06, -0.1, 0.86], space: 'root', pole: [1, -0.6, 0], fingers: [0, 1, 0.1], palm: [0, 0, 1], hand: 'palm' }, armR: { p: [0.08, -0.26, 0.78], space: 'root', pole: [1, -0.6, 0], fingers: [0.1, 1, 0.1], palm: [0, 0, 1], hand: 'palm' },
    legL: { p: [0.08, 0, 0.18], foot: [0, 6] }, legR: { p: [0.14, 0, -0.86], foot: [36, 16] }, tail: { lift: 10, curl: 40 },
  },
  salute: { // 抱拳
    hips: [0.05, -0.03, 0], lean: [4, 0, -2], spine: [10, 0, 2], head: [10, 0, 0],
    armR: { p: [0.1, -0.08, 0.5], space: 'mid', pole: [1, -0.5, 0], fingers: [-0.62, 0.2, 0.76], palm: [-0.7, -0.1, -0.6], hand: 'fist' }, armL: { p: [0.12, -0.08, 0.58], space: 'mid', pole: [1, -0.5, 0], fingers: [-0.72, 0.62, 0.1], palm: [-0.1, -0.1, -1], hand: 'flat' },
    legL: { p: [0.03, 0, 0.05], foot: [0, 12] }, legR: { p: [0.05, 0, -0.06], foot: [0, 18] },
  },
  pray: { // 合十
    hips: [0, -0.02, 0], lean: [2, 0, 0], spine: [8, 0, 0], head: [16, 0, 0],
    armL: { p: [0.035, -0.16, 0.46], space: 'mid', pole: [1, -0.6, 0], fingers: [0.02, 0.96, 0.25], palm: [-1, 0, 0], hand: 'pray' }, armR: { p: [0.035, -0.16, 0.46], space: 'mid', pole: [1, -0.6, 0], fingers: [0.02, 0.96, 0.25], palm: [-1, 0, 0], hand: 'pray' },
    legL: { p: [-0.02, 0, 0], foot: [0, 8] }, legR: { p: [-0.02, 0, 0], foot: [0, 8] }, tail: { lift: -30, curl: 80 },
  },
  pointAt: { // 指人：弓步探身，指尖到后脚一条斜线
    hips: [0.06, -0.24, 0.16], lean: [16, 12, -4], spine: [4, 22, 4], head: [-16, -28, 0],
    armR: { p: [-0.1, 0.16, 0.97], space: 'root', pole: [0.8, -0.8, 0], roll: 70, hand: 'point' }, armL: { p: [0.36, -0.58, -0.2], pole: [1, 0.2, -0.7], fingers: [-0.45, -0.75, 0.42], palm: [-0.8, 0.35, -0.3], hand: 'fist' },
    legR: { p: [0.08, 0, 0.62], foot: [0, 8] }, legL: { p: [0.14, 0, -0.46], foot: [30, 32] }, tail: { lift: 50, curl: 100, side: 20 },
  },
  command: { // 挥手令下：立定，手臂前上方一展
    hips: [0.12, -0.03, 0.02], lean: [-6, 10, -6], spine: [-8, 12, 8], head: [-4, -18, -4],
    armR: { p: [0.34, 0.42, 0.8], pole: [0.8, -0.8, -0.2], fingers: [0.2, 0.42, 0.9], palm: [-0.6, -0.4, 0.4], hand: 'palm' }, armL: { p: [0.1, -0.64, 0.12], pole: [1, 0.05, -0.55], fingers: [-0.45, -0.75, 0.42], palm: [-0.8, 0.35, -0.3], hand: 'fist' },
    legL: { p: [0.02, 0, -0.04], foot: [0, 10] }, legR: { p: [0.26, 0, 0.26], foot: [0, 26] },
  },
  cheer: { // 振臂欢呼
    hips: [0.08, -0.06, 0.08], lean: [-8, 6, -6], spine: [-16, 4, 10], head: [-18, 0, -8],
    armR: { p: [0.34, 0.9, 0.12], pole: [1, 0, 0.2], hand: 'fist' }, armL: { p: [0.62, 0.52, 0.2], pole: [0.6, -0.8, 0], hand: 'fist' }, clavR: [10, 0], clavL: [4, 0],
    legL: { p: [0.14, 0, 0.04], foot: [0, 18] }, legR: { p: [0.26, 0, -0.02], foot: [18, 26] }, tail: { lift: 70, curl: 150 },
  },
  spell: { // 掐诀施法：一手剑指立于鼻前，一手后展
    hips: [-0.06, -0.22, -0.04], lean: [4, -34, 3], spine: [-2, 14, -5], head: [4, 26, 2],
    armL: { p: [-0.18, 0.1, 0.52], pole: [0.9, -0.8, 0], fingers: [-0.05, 0.98, 0.15], palm: [-0.9, 0, -0.3], hand: 'point' }, armR: { p: [0.7, 0.04, -0.4], pole: [0.4, -0.4, -1], fingers: [0.75, 0.5, -0.2], palm: [0.2, -0.6, 0.7], hand: 'pinch' },
    legL: { p: [0.06, 0, 0.46], foot: [0, 8] }, legR: { p: [0.16, 0, -0.36], foot: [0, 50] }, tail: { lift: 44, curl: 180, side: 16 },
  },
  shield: { // 抬臂挡强光/冲击
    hips: [0, -0.26, -0.18], lean: [-4, -26, 0], spine: [16, -8, 4], head: [16, 14, -10],
    armL: { p: [-0.1, 0.1, 1.5], space: 'head', pole: [1, 0.05, 0.4], roll: 60, hand: 'fist' }, armR: { p: [0.3, -0.36, 0.46], pole: [1, -0.4, -0.3], fingers: [0.1, 0.7, 0.6], palm: [0, -0.3, 1], hand: 'palm' },
    legL: { p: [0.1, 0, 0.4], foot: [0, 10] }, legR: { p: [0.2, 0, -0.5], foot: [0, 44] }, tail: { lift: -10, curl: 30 },
  },
  tiptoe: { // 蹑手蹑脚
    hips: [0.02, -0.2, 0.06], lean: [24, 8, -4], spine: [20, -8, 4], head: [-30, -6, 8],
    armL: { p: [0.18, -0.2, 0.56], pole: [1, -0.4, -0.2], fingers: [0.1, -0.5, 0.8], palm: [0, -0.9, -0.4], hand: 'claw' }, armR: { p: [0.2, -0.12, 0.44], pole: [1, -0.4, -0.2], fingers: [0.1, -0.5, 0.8], palm: [0, -0.9, -0.4], hand: 'claw' },
    legL: { p: [0.02, 0, 0.02], foot: [40, 8] }, legR: { p: [0.06, 0.26, 0.3], foot: [44, 4] }, tail: { lift: 60, curl: 190, side: 20 },
  },
  // —— 挫败
  hit: { // 挨打后仰：受力点在胸，头手脚滞后
    hips: [0, -0.16, -0.24], lean: [-16, 16, 6], spine: [-6, 20, 12], head: [-34, 16, 14],
    armL: { p: [0.62, 0.22, 0.6], pole: [0.4, -0.8, 0], hand: 'claw' }, armR: { p: [0.72, -0.12, 0.5], pole: [0.4, -0.8, -0.2], hand: 'palm' },
    legL: { p: [0.12, 0.2, 0.42], foot: [-14, 10] }, legR: { p: [0.18, 0, -0.44], foot: [26, 34] }, tail: { lift: -20, curl: 30, side: 20 },
  },
  slump: { // 垂头丧气
    hips: [0.06, -0.08, -0.03], lean: [4, 0, -3], spine: [30, 0, 4], head: [34, 6, 4],
    armL: { p: [0.12, -0.9, 0.24], hand: 'relax' }, armR: { p: [0.1, -0.92, 0.2], hand: 'relax' }, clavL: [-10, 8], clavR: [-12, 8],
    legL: { p: [0.02, 0, 0], foot: [0, 4] }, legR: { p: [0.08, 0, 0.12], foot: [0, 10] }, tail: { lift: -60, curl: 30 },
  },
  crawl: { // 伏地撑起：手撑地往上挣
    hips: [0, -0.68, -0.3], lean: [72, 0, 0], spine: [-6, 6, 0], head: [-46, 0, 0],
    armL: { p: [0.14, 0.02, 0.36], space: 'ground', pole: [1, 0.2, -0.6], fingers: [0.1, 0, 1], palm: [0, -1, 0], hand: 'palm' }, armR: { p: [0.2, 0.02, 0.06], space: 'ground', pole: [1, 0.4, -0.6], fingers: [0.2, 0, 1], palm: [0, -1, 0], hand: 'palm' },
    legL: { p: [0.1, 0, -0.62], pole: [0.2, -0.6, 1], foot: [62, 0] }, legR: { p: [0.14, 0, -0.9], pole: [0.2, -0.6, 1], foot: [66, 0] }, tail: { lift: -50, curl: 60, side: 14 },
  },
  prone: { // 趴
    hips: [0, -0.92, -0.2], lean: [88, 0, 0], spine: [-14, 0, 4], head: [-34, 24, 0],
    armL: { p: [0.3, 0.02, 0.62], space: 'ground', pole: [1, 0.1, -0.2], fingers: [0, 0, 1], palm: [0, -1, 0], hand: 'claw' }, armR: { p: [0.34, 0.02, 0.1], space: 'ground', pole: [1, 0.3, -0.4], fingers: [0.2, 0, 1], palm: [0, -1, 0], hand: 'relax' },
    legL: { p: [0.14, -0.02, -0.98], pole: [0.6, -1, 0], foot: [78, 0], air: 1 }, legR: { p: [0.2, -0.02, -0.86], pole: [1, -0.6, 0], foot: [78, 0], air: 1 }, tail: { lift: -72, curl: 30, side: 24 },
  },
  pinned: { // 被山压住：只有胸口以上在外，双肘撑地昂头。原点在压住的位置，身体向 +z 伸出
    hips: [0, -0.9, -0.42], lean: [84, 0, 0], spine: [-38, 5, 0], head: [-34, 8, 4],
    armL: { p: [0.2, 0.02, 0.62], space: 'ground', pole: [1, 0.2, -0.3], fingers: [-0.3, 0, 1], palm: [0, -1, 0], hand: 'claw' }, armR: { p: [0.26, 0.02, 0.36], space: 'ground', pole: [1, 0.3, -0.5], fingers: [-0.3, 0, 1], palm: [0, -1, 0], hand: 'palm' },
    legL: { p: [0.06, 0, -1.4], pole: [0.2, -1, 0], foot: [80, 0], air: 1 }, legR: { p: [0.06, 0, -1.4], pole: [0.2, -1, 0], foot: [80, 0], air: 1 }, tail: { lift: -84, curl: 10 },
  },
  fallen: { // 仰面倒地：一膝立起，一臂甩开
    hips: [0, -0.9, 0], lean: [-86, 0, 6], spine: [6, 8, 6], head: [4, 34, 0],
    armL: { p: [0.86, 0.02, -0.46], space: 'ground', pole: [0.2, 0.4, 1], fingers: [1, 0, -0.4], palm: [0, 1, 0], hand: 'relax' }, armR: { p: [0.36, 0.04, 0.42], space: 'ground', pole: [1, 0.4, 0], fingers: [0.3, 0, 1], palm: [0, 1, 0], hand: 'relax' },
    legL: { p: [0.2, -0.02, 0.92], pole: [0.8, 1, 0], foot: [40, 0], air: 1 }, legR: { p: [0.12, 0, 0.5], pole: [0.3, 1, 0.1], foot: [0, 16] }, tail: { lift: -60, curl: 30, side: 60 },
  },
  curlUp: { // 蜷成一团侧睡：膝顶胸口，两手拢在颌下，头埋下来（尾巴另用 tailNose 盖鼻子）
    hips: [0, -0.86, 0], lean: [0, 0, 82], spine: [88, 0, -6], head: [26, 0, 6],
    armL: { p: [-0.12, -0.2, 0.44], pole: [-0.1, -1, 0.1], fingers: [-0.4, 0.8, 0.1], palm: [-0.4, 0, -1], hand: 'relax' }, armR: { p: [-0.1, -0.14, 0.46], pole: [-0.1, -1, 0.1], fingers: [-0.4, 0.8, 0.1], palm: [-0.4, 0, -1], hand: 'relax' },
    legL: { p: [-0.42, 0.06, 0.34], pole: [0.6, 0.1, 1], foot: [40, 0], air: 1 }, legR: { p: [0.3, -0.02, 0.42], pole: [-0.6, 0.1, 1], foot: [40, 0], air: 1 }, tail: { lift: 0, curl: 200, side: 30 },
  },
  sleep: { // 侧卧酣睡：以手枕头
    hips: [0, -0.84, 0], lean: [-12, 0, 82], spine: [22, 0, -8], head: [14, 0, 10],
    armL: { p: [1.0, -0.2, 0.3], space: 'head', pole: [1, 0.3, 0.6], fingers: [-0.6, 0.7, -0.2], palm: [-0.8, -0.4, 0], hand: 'flat' }, armR: { p: [0.1, -0.5, 0.6], pole: [1, -0.4, 0], hand: 'relax' },
    legL: { p: [-1.1, -0.04, 0.24], pole: [0, 0, 1], foot: [30, 0], air: 1 }, legR: { p: [0.74, 0.2, 0.4], pole: [0, 0, 1], foot: [30, 0], air: 1 }, tail: { lift: 0, curl: 180, side: 20 },
  },
};

/** 动作：时间轴上的关键姿态。seq/act 用；[秒, 姿态, 到达缓动]，省略缓动 = 顺滑穿过不停顿。 */
export const ACTS = {
  // keys: [秒, 姿态, 到达缓动]；省略缓动 = 顺滑穿过不停顿。air: [离地秒, 落地秒, 腾空高度(腿长)]，按抛物线走
  chop: { keys: [[0, 'ready'], [0.42, 'chopUp', 'io'], [0.5, 'chopUp'], [0.62, 'chop', 'in'], [1.0, 'chop', 'out'], [1.6, 'ready', 'io']] },
  sweep: { keys: [[0, 'ready'], [0.42, 'sweepBack', 'io'], [0.5, 'sweepBack'], [0.68, 'sweep', 'in'], [1.0, 'sweep', 'out'], [1.7, 'ready', 'io']] },
  uppercut: { keys: [[0, 'ready'], [0.36, 'sweepBack', 'io'], [0.56, 'uppercut', 'in'], [0.95, 'uppercut', 'out'], [1.6, 'ready', 'io']] },
  thrust: { keys: [[0, 'ready'], [0.34, 'thrustBack', 'io'], [0.42, 'thrustBack'], [0.52, 'thrust', 'in'], [0.85, 'thrust', 'out'], [1.45, 'ready', 'io']] },
  jump: { keys: [[0, 'stand'], [0.32, 'crouchJump', 'io'], [0.38, 'crouchJump'], [0.56, 'leap', 'out'], [0.95, 'float'], [1.22, 'land', 'io'], [1.6, 'land', 'out'], [2.3, 'stand', 'io']], air: [0.42, 1.2, 1.5] },
  leapChop: { keys: [[0, 'ready'], [0.3, 'crouchJump', 'io'], [0.38, 'crouchJump'], [0.8, 'leapChop', 'out'], [0.98, 'leapChop'], [1.18, 'chop', 'in3'], [1.7, 'chop', 'out'], [2.4, 'ready', 'io']], air: [0.42, 1.16, 1.7] },
  flip: { keys: [[0, 'stand'], [0.3, 'crouchJump', 'io'], [0.36, 'crouchJump'], [0.52, 'leap', 'out'], [0.72, 'tuck'], [1.05, 'tuck'], [1.25, 'land', 'io'], [1.6, 'land', 'out'], [2.3, 'stand', 'io']], air: [0.4, 1.24, 2.0], flip: [0.56, 1.14, 360] },
};

/** 手势：[拇指对掌, 拇指根屈, 拇指尖屈, 食指根屈, 食指尖屈, 三指根屈, 三指尖屈, 张开]，角度 */
export const HANDS = {
  flat: [0, 0, 0, 0, 0, 0, 0, 0], relax: [14, 10, 14, 16, 22, 24, 30, 2], fist: [58, 26, 40, 82, 96, 84, 98, 0], grip: [62, 16, 34, 58, 78, 62, 82, 2],
  point: [54, 24, 40, 2, 4, 84, 96, 0], claw: [10, 6, 34, -8, 62, -2, 58, 9], pinch: [46, 14, 26, 46, 44, 14, 22, 5], palm: [-12, -8, -6, -6, -4, -6, -4, 9], pray: [8, 0, 0, 0, 0, 0, 0, -1],
  pinch2: [26, 27, 18, 38, 56, 18, 24, 10], pinchShut: [28, 28, 20, 46, 62, 24, 30, 9], wave: [-14, -10, -8, -4, 2, -6, 4, 12], // 悟空：pinch2 两指夹住远处一粒光、余指舒展；pinchShut 捏拢；wave 高举张开
};
