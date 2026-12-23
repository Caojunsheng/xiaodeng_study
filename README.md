# 登登英语 · 小登汽车馆

[进入英语乐园](https://caojunsheng.github.io/xiaodeng_study/)　·　[直接进入中文汽车馆](https://caojunsheng.github.io/xiaodeng_study/#cars)

适合亲子一起使用的静态学习网页，无需安装、注册或配置后端。在线版 `index.html` 优先加载首页缩略图，图鉴滚动到附近时加载对应图集。学习和游戏只加载当前所需的小图与录音。进入题目后，后台提前准备下一题的图片和声音。浏览器报告开启节省流量时跳过预取。

需要离线使用时，下载 [单文件版](./offline.html)。它是独立的经典版，不包含下方的互动乐园。保留原有内嵌图片和 684 段语音，约 21 MB。

## 互动乐园（在线版）

- 首页点小猫听猫叫，「去找小猫」进入动物朋友。点动物做动作，点下方照片听单词。其他主题从学习卡点「玩一玩」进入场景，可返回原卡。各主题点「换一个」按随机顺序走完一轮，每轮不重复。
- 游戏乐园提供听声猜动物、森林捉迷藏、喂小动物、魔法泡泡、送朋友回家。水族馆可点读和换一群。颜色、天气、衣物和水果场景下方可横向选图。
- 汽车馆把 100 个车标混合展示，点图直接听中文名，也可以每轮学习 5 个车标。
- 英语答对收集贴纸，重试不扣奖励。小游戏不计入正式测验准确率。贴纸随英语学习记录一起清空。
- 家长中心可减少动态效果、关闭环境音效、开启场景轻音乐（默认关）。顶部开关控制自动播放，手动点读和听声音仍可用。
- 互动页使用 24 种分层小动物，其他卡片复用照片及主题动效。听声猜动物只用 7 类录音，场景中还使用卡通拟音。录音及合成音效详见 [素材说明](audio/nature/CREDITS.md)。

## 两套独立的学习内容

**英语乐园**包含 10 个主题，按孩子日常接触的物品和活动选词，共 242 张卡。在线版首页每轮混合抽取 3 张，也可以点主题在该主题内抽取。先点读，再听音选图，最后用一句日常英语和孩子互动。图鉴按主题排列，方便找词点读。

每轮随机抽取，轮内不重复，优先选择没看过的卡片，再优先选择测验次数较少的卡片。点「再来一轮」沿用当前选择的范围。复习只使用学过的卡片，数量不足一轮时按实际数量练习。

| 主题 | 词条 |
| --- | --- |
| 动物朋友 | Cat, Dog, Rabbit, Panda, Lion, Tiger, Monkey, Elephant, Giraffe, Horse, Cow, Sheep, Pig, Duck, Chicken, Goose, Zebra, Bear, Fox, Squirrel, Mouse, Frog, Snail, Penguin |
| 美味水果 | Apple, Banana, Orange, Grapes, Pear, Peach, Strawberry, Watermelon, Pineapple, Cherries, Kiwi, Mango, Blueberries, Lemon, Dragon fruit, Lychee, Coconut, Avocado, Mandarin, Pomelo |
| 日常用品 | Ball, Cup, Book, Chair, Bed, Clock, Key, Umbrella, Toothbrush, Pencil, Pen, Eraser, Ruler, Scissors, Notebook, Crayons, Backpack, Spoon, Fork, Plate, Bowl, Chopsticks, Water bottle, Comb, Soap, Towel, Toothpaste, Mirror, Shower, Broom, Bucket, Trash can, Table, Sofa, Pillow, Blanket, Lamp, Door, Window, Fan, Television |
| 交通工具 | Car, Bus, Truck, Taxi, Fire truck, Police car, Train, Airplane, Bicycle, Ambulance, School bus, Motorcycle, Kick scooter, Tricycle, Skateboard, Tractor, Excavator, Dump truck, Cement mixer, Garbage truck, Helicopter, Subway, High-speed train, Sailboat |
| 好吃的食物 | Bread, Milk, Egg, Rice, Noodles, Cake, Carrot, Corn, Tomato, Pizza, Hamburger, Sandwich, Fries, Dumplings, Steamed bun, Soup, Cookie, Chocolate, Ice cream, Candy, Potato, Cucumber, Broccoli, Cabbage, Peas, Mushroom, Onion, Pumpkin, Eggplant, Lettuce, Yogurt, Water |
| 缤纷颜色 | Red, Yellow, Blue, Green, Purple, Pink, Black, White, Brown, Orange, Gray, Sky blue |
| 大自然 | Sun, Moon, Star, Cloud, Rain, Snow, Tree, Flower, Rainbow, Mountain, River, Lake, Ocean, Beach, Grass, Leaf, Rock, Sand, Ice, Lightning, Sunset |
| 身体与动作 | Eye, Ear, Nose, Mouth, Tooth, Tongue, Hand, Foot, Leg, Hair, Eyebrow, Cheek, Chin, Forehead, Arm, Thumb, Fist, Knee, Toes, Smile, Laugh, Cry, Sleep, Walk, Run, Jump, Clap, Drink, Eat, Brush your teeth, Wash your hands |
| 穿衣打扮 | Hat, Shirt, Pants, Dress, Coat, Scarf, Socks, Shoe, Gloves, Jacket, Sweater, Shorts, Skirt, Jeans, Pajamas, Raincoat, Boots, Sandals, Slippers, Sneakers, Helmet, Glasses, Watch |
| 海洋世界 | Fish, Whale, Dolphin, Shark, Octopus, Crab, Turtle, Shrimp, Jellyfish, Starfish, Seahorse, Squid, Lobster, Seal |

**小登汽车馆**单独学习 100 个品牌，每轮随机抽取 5 张。点车标听中文名，听中文提示找车标，和家人一起在画册里辨认。部分车标本身有外文字母，学习和测验只使用中文。车标进度不计入英语学习。

品牌清单见 `index.html` 中的 `garages`，全部品牌共用一个题库。

## 怎么用

- 在线版答对后会弹出点赞贴纸，并播放“登登，你真棒！”女声短音频。家长中心可单独选择两款合成音色或本机普通话。短音频加载失败时尝试本机朗读。关闭自动发音后仅显示视觉反馈。家长中心可试听鼓励。
- 选错时重听题目，亮边提示可以再试的图。答对后约 3 秒自动继续，点“再听单词”或“再听车名”可以留在当前题。可在家长中心切换为点按下一题。完成后点小手击掌，练习统计保留在家长中心。

- 在线版在「家长中心 → 朗读设置」中分别试听美式英语和普通话，可按设备选择本机音色或原录音。默认使用舒缓语速，也能切换慢速跟读或正常语速。试听不计进度。音色和语速保存在当前浏览器。

- 点图片或「再听一次」可以重复播放。右上角的声音开关控制自动发音。
- 每题只统计第一次选择，可以反复尝试。「复习小站」分别推荐两类内容中上次没选对、最久未学的卡片。
- 在「家长中心」切换英语单词和中文车标，点击任意记录勾选日常观察。五个阶段只供家庭参考。清空操作只作用于当前类别。
- 进度保存在浏览器 localStorage，首次打开新版时自动迁移旧版 9 个单词的记录。应用不上传进度、不使用摄像头或麦克风。清除站点数据会删除记录，不同设备、浏览器和文件地址不自动同步。
- iPhone 可用 Safari 打开，点分享菜单里的「添加到主屏幕」。电脑离线使用请下载 `offline.html`，仅下载 `index.html` 会缺少图片和语音。直接打开文件时能否保存进度取决于浏览器设置。

## 维护

在线版需要同时发布 `index.html`、`friends.js`、`park.js`、`park.css`、`media-worker.js`、`images/` 和 `audio/`。首页图集在 `images/home.webp`，学习图集坐标见 `pictures`，首页坐标见 `covers`。每个 `audio/<卡片 ID>.json` 按顺序存放原始点读、问句两个 MP3 数据网址。保持卡片 ID 和存储键不变即可沿用线上进度。单文件版独立维护。

游戏、学习和单张卡片使用 `images/cards/` 的 224 像素 WebP 图片。录音从 `audio/clips/` 分开读取，问句使用 `find-` 前缀。音效仍保存在 `audio/nature/`。音频首次播放后最多缓存 14 段解码结果，预取图片最多保留 16 张。替换原始图集或语音 JSON 后，使用 Python 3 和支持 WebP 的 ImageMagick 6 执行 `python3 tools/build_media.py`，一并发布生成的文件。

本地在仓库目录运行 `python3 -m http.server 8088 --bind 127.0.0.1`，访问 `http://127.0.0.1:8088/`。GitHub Pages 使用 `gh-pages` 分支的根目录。验证修改后，将同一提交推送到 `main` 和 `gh-pages`。

### 回归检查

在装有 Python Playwright 和 Chromium 的开发环境中执行 `python3 tests/park_smoke.py`。测试会自行启动临时静态服务，用独立浏览器检查首屏请求、五种游戏、英语和车标练习、首次答题统计、鼓励播放、收藏恢复、水族馆和汽车馆。再运行 `python3 tests/catalog_smoke.py` 检查全部 242 个英语词条、100 个车标的卡片和录音、英语主题洗牌以及窄屏排版。网页运行不依赖这些测试工具。

首页加载完毕后，在允许自动发音和预取时准备小猫的单词录音。进入游戏菜单时分批准备首题声音。图鉴使用 images/thumbs/ 中的半尺寸图集。HTTPS 或 localhost 下 media-worker.js 按访问缓存本站 WebP 和 MP3，不缓存页面和脚本。替换同名媒体文件时请递增 worker 中的版本号。建议在浏览器网络面板检查首屏没有提前请求乐园模块。

## 素材说明

- 在线版的两段答题鼓励音频使用 [Kokoro-82M-v1.1-zh](https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh) 预生成（zf_003、zf_021），只在答题或试听时加载，不需要安装语音模型。

- 230 张单词图、首页小猫和汽车馆封面使用 AI 生成的写实配图。12 张颜色卡保留纯色色块。
- 车标来自 [car-logos-dataset v2.9.0](https://github.com/filippofilip95/car-logos-dataset/tree/v2.9.0)，用于图形识别教学。车标有不同年代和款式，相关商标归各自权利人所有。素材许可说明附在 HTML 内。
- 使用 sherpa-onnx 和 Piper 的 en_US-lessac-medium 与 zh_CN-huayan-medium 模型预生成英语、普通话语音。在线版优先使用本机对应语言的语音，缺少合适音色或朗读失败时使用这些录音。离线单文件版沿用原来的播放方式。

### 第二批互动

首页「玩挖掘机」依次挖土、抬臂、翻斗。贴纸书在游戏乐园中。小猫、小狗、兔子和大象各有两个交替动作。捉迷藏默认两选一，完成后「换难度」可切换为三选一。学习卡的「玩一玩」仍可回到原卡片。

第二批 28 个动作短句使用 FFmpeg 的 Flite SLT 美式英语合成备用音频，存放在 audio/actions/。林间草地背景 images/meadow.webp 为 AI 生成。运行 python3 tests/story_smoke.py 可检查新增短句、分步操作和捉迷藏线索。

### 全词条互动与离线玩耍

在线版共 275 个双语动作，涵盖 24 种动物的 52 个动作、24 种交通工具的 29 个动作和其余 194 张词卡。新增的 223 条英语备用音频沿用 Flite SLT。图形使用分层 SVG、词卡图片和设备字体图标，同类词共享交互。家长中心可选下载动物或交通工具自由玩包，未包含全部课程、游戏和汽车馆。使用同一浏览器从原网址进入，浏览器清理站点数据后须重新下载。

发布时还需包含 stories.js 和 pack.json。变更词表、素材、模块版本后执行 python3 tools/build_packs.py 更新清单。运行 python3 tests/all_actions.py 检查全部动作与音频，python3 tests/offline_play.py 检查离线重开和清理。
