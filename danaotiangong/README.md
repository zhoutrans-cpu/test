# 太空西游记之大闹天宫

一部在浏览器里实时渲染的三维动画短片，约八分半钟，九段、五十六个镜头。

> 一只石猴上天，要给怕黑的小猴，摘一盏不走的灯。

![太空西游记之大闹天宫](src/assets/thumb.jpg)

造型、动画、布景、特效、配乐、音效全部由程序写成，没有使用任何现成的三维模型与贴图。

| | | |
|---|---|---|
| ![花果山](docs/%E5%89%A7%E7%85%A7/02-%E8%8A%B1%E6%9E%9C%E5%B1%B1.jpg) | ![龙宫](docs/%E5%89%A7%E7%85%A7/03-%E9%BE%99%E5%AE%AB.jpg) | ![天庭](docs/%E5%89%A7%E7%85%A7/04-%E5%A4%A9%E5%BA%AD.jpg) |
| ![天马监](docs/%E5%89%A7%E7%85%A7/05-%E5%A4%A9%E9%A9%AC%E7%9B%91.jpg) | ![蟠桃园](docs/%E5%89%A7%E7%85%A7/06-%E8%9F%A0%E6%A1%83%E5%9B%AD.jpg) | ![哪吒](docs/%E5%89%A7%E7%85%A7/08-%E5%93%AA%E5%90%92.jpg) |
| ![二郎神](docs/%E5%89%A7%E7%85%A7/09-%E4%BA%8C%E9%83%8E%E7%A5%9E.jpg) | ![出炉](docs/%E5%89%A7%E7%85%A7/10-%E5%87%BA%E7%82%89.jpg) | ![挥手](docs/%E5%89%A7%E7%85%A7/11-%E6%8C%A5%E6%89%8B.jpg) |

这些都是实时画面的截图（高画质）。后半部的在 `docs/剧照/`，建议看完片子再翻。

## 怎么看

- **最省事**：双击仓库根目录的 `太空西游记之大闹天宫.html`（单文件版，离线可看，声音也在里面）。
- **放到网站上**：把 `danaotiangong/dist/` 整个文件夹传上去（`index.html`、`app.js`、三条音轨和导出视频用的 `track.js`）。网站要支持“从中间取”（HTTP Range，返回 206）：不支持的话苹果手机放不出音轨，页面会改成整条下载再放，要多等一会儿。音轨放在别的域名上时，那边还要允许跨域读取（`Access-Control-Allow-Origin`）。
- **用手机看**：请打开放到网站上的网址，不要传单文件版。四十多兆的单文件在手机上又慢又占内存，有些聊天软件和文件管理器里根本打不开。
- 建议用电脑上的 Chrome、Edge 或 Safari，戴耳机。需要 WebGL2；画质会按机器快慢自动调整。

| 操作 | 键盘 | 鼠标、触屏 |
|---|---|---|
| 播放、暂停 | 空格 | 点画面（触屏先唤出控制条，再点一下暂停） |
| 前后五秒 | ← → | 拖进度条（上面有分幕刻度） |
| 静音、关配音、剧本、全屏 | M、V、S、F | 右下角按钮 |
| 转动视角 | | 暂停后按住画面拖动 |

剧本抽屉里点任意一句台词，就跳到那一句。

## 存成视频

控制条右边有「导出横屏」「导出竖屏」两个按钮，片头页和片尾页上也有。点开选好清晰度，按「开始导出」。

| | 横屏 | 竖屏 |
|---|---|---|
| 画幅 | 16:9，片子原样，字幕写在下边的黑边里 | 9:16，五十六个镜头逐个重新取景，天和地都接着拍下去，不是把两边切掉 |
| 大小 | 1080p 约 590 MB，720p 约 310 MB（手机上压到约 180 MB） | 一样 |

- 出来的是普通的 MP4（H.264 画面、AAC 声音，每秒三十格），配音、配乐、字幕、幕名都在里面；可以选要不要带片尾。
- 不是录屏，每一格都重新画，所以机器慢也不会掉帧，只是要多等一会儿。导出时可以去干别的，别关那个页面。
- 压视频靠浏览器自带的编码器，用新一点的 Chrome、Edge 或 Safari 最稳。

## 目录

| 路径 | 内容 |
|---|---|
| `src/script.js` | 唯一的时间表：镜头时长、台词、台词起点。画面、配音、配乐、字幕都以它为准 |
| `src/acts/` | 逐镜的导演脚本。每个镜头是一个“时间 → 画面”的函数，拖到哪一秒都是同一幅画面 |
| `src/cast/`、`src/sets/`、`src/fx/` | 角色、布景、特效 |
| `src/engine/` | 渲染管线、后期、骨骼与表演、布料、毛发、备片、放映 |
| `src/export/`、`src/shuping.js` | 导出视频：逐格出片、压字幕、封装 MP4；每个镜头的竖屏取景 |
| `sculpt/` | 用数学公式雕刻角色，烘成 `src/assets/mesh/*.bin` |
| `audio/` | 配音、作曲、音效、混音（Python），产物是 `src/assets/audio/` 里的三条音轨；`film.aac` 是导出视频用的整条混音 |
| `docs/` | 剧作阐述、分镜、角色设定、总谱、制作约定与各部门速查；剧照 |
| `labs/`、`tools/` | 单件验收台；截图、动作体检、整片验收、字体裁剪 |

## 重新制作

在仓库根目录：

```bash
npm install
node danaotiangong/build.mjs
```

打包出 `danaotiangong/dist/`、单文件版和 `大闹天宫-剧本.md`。

看某一镜的某一秒（需要 Playwright 与 Chromium）：

```bash
node danaotiangong/tools/shot.mjs 1-2@8.4 6-1@6.0 --w 1280 --q mid --out 截图
```

声音只有在改了时间表或声音点之后才需要重做，步骤写在 `docs/速查/声音.md`。换过音轨要再跑一次 `python3 danaotiangong/tools/track.py`，导出的视频才会跟着换。

看竖屏的取景，加 `--tall`：

```bash
node danaotiangong/tools/shot.mjs 1-2@8.4 --tall --w 540 --out 截图
```

## 用到的开源成果

| 用途 | 名称 | 许可 |
|---|---|---|
| 渲染 | [three.js](https://github.com/mrdoob/three.js) | MIT |
| 网格压缩 | [meshoptimizer](https://github.com/zeux/meshoptimizer) | MIT |
| 打包 | [esbuild](https://github.com/evanw/esbuild) | MIT |
| 配音（语音合成，角色声音经过再加工） | Kokoro-82M | Apache-2.0 |
| 乐器采样 | MuseScore General、FluidR3（经 FluidSynth 演奏） | MIT，部分采样为 CC0 或公有领域 |
| 片名与幕名 | 志莽行书 Zhi Mang Xing、马善政楷书 Ma Shan Zheng | SIL OFL 1.1 |
| 标题 | 站酷小薇 ZCOOL XiaoWei | SIL OFL 1.1 |
| 字幕与正文 | 思源宋体 Noto Serif SC | SIL OFL 1.1 |

网页里只嵌入了用到的那些字。
