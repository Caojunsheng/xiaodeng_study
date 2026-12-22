# 登登英语 · 小登汽车馆

[进入英语乐园](https://caojunsheng.github.io/xiaodeng_study/)　·　[直接进入中文汽车馆](https://caojunsheng.github.io/xiaodeng_study/#cars)

一个适合亲子一起使用的单文件学习网页。所有卡片、车标和 280 段语音都内嵌在 `index.html`，无需安装、注册或配置后端。

## 两套独立的学习内容

**英语乐园**包含 90 个英语单词，分成 10 个主题。每轮先点读 3 张卡，再听英文选图，最后用一句日常英语和孩子互动。单词图鉴可以按主题挑选任意小组。

| 主题 | 单词 |
| --- | --- |
| 交通工具 | car, bus, truck, taxi, fire truck, police car, train, airplane, bicycle |
| 动物朋友 | cat, dog, rabbit, panda, lion, tiger, monkey, elephant, giraffe |
| 美味水果 | apple, banana, orange, grapes, pear, peach, strawberry, watermelon, pineapple |
| 日常用品 | ball, cup, book, chair, bed, clock, key, umbrella, toothbrush |
| 好吃的食物 | bread, milk, egg, rice, noodles, cake, carrot, corn, tomato |
| 缤纷颜色 | red, yellow, blue, green, purple, pink, black, white, brown |
| 大自然 | sun, moon, star, cloud, rain, snow, tree, flower, rainbow |
| 我的身体 | eye, ear, nose, mouth, tooth, tongue, hand, foot, leg |
| 穿衣打扮 | hat, shirt, pants, dress, coat, scarf, socks, shoe, gloves |
| 海洋世界 | fish, whale, dolphin, shark, octopus, crab, turtle, shrimp, jellyfish |

**小登汽车馆**单独学习 50 个品牌，每轮 2–3 张。点车标听中文名，听中文提示找车标，和家人一起在画册里辨认。部分车标本身有外文字母，学习和测验只使用中文。车标进度不计入英语学习。

| 类别 | 品牌 |
| --- | --- |
| 国产一组 | 比亚迪、吉利、长安、奇瑞、红旗、五菱、长城、东风、传祺、荣威 |
| 国产二组 | 蔚来、小鹏、理想、小米、问界、极氪、领克、腾势、埃安、坦克 |
| 欧洲车标 | 大众、宝马、奔驰、奥迪、保时捷、斯柯达、沃尔沃、标致、雪铁龙、雷诺 |
| 日韩车标 | 丰田、本田、日产、马自达、雷克萨斯、铃木、斯巴鲁、三菱、起亚、现代 |
| 更多名车 | 特斯拉、别克、福特、凯迪拉克、雪佛兰、吉普、路虎、迷你、法拉利、兰博基尼 |

## 怎么用

- 点图片或「再听一次」可以重复播放。右上角的声音开关控制自动发音。
- 每题只统计第一次选择，可以反复尝试。「复习小站」分别推荐两类内容中上次没选对、最久未学的卡片。
- 在「家长中心」切换英语单词和中文车标，点击任意记录勾选日常观察。五个阶段只供家庭参考。清空操作只作用于当前类别。
- 进度保存在浏览器 localStorage，首次打开新版时自动迁移旧版 9 个单词的记录。应用不上传进度、不使用摄像头或麦克风。清除站点数据会删除记录，不同设备、浏览器和文件地址不自动同步。
- iPhone 可用 Safari 打开，点分享菜单里的「添加到主屏幕」。电脑可下载 `index.html` 使用。直接打开文件时能否保存进度取决于浏览器设置。

## 维护

本地在仓库目录运行 `python3 -m http.server 8088 --bind 127.0.0.1`，访问 `http://127.0.0.1:8088/`。GitHub Pages 使用 `gh-pages` 分支的根目录。验证修改后，将同一提交推送到 `main` 和 `gh-pages`。

## 素材说明

- 新增插图取自 [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji) 的 Flat 图形，通过 @lobehub/fluent-emoji-flat 1.1.0 获取。
- 车标来自 [car-logos-dataset v2.9.0](https://github.com/filippofilip95/car-logos-dataset/tree/v2.9.0)，用于图形识别教学。车标有不同年代和款式，相关商标归各自权利人所有。素材许可说明附在 HTML 内。
- 使用 sherpa-onnx 和 Piper 的 en_US-lessac-medium 与 zh_CN-huayan-medium 模型预生成英语、普通话语音。浏览器无法播放时尝试调用对应语言的系统朗读功能。
