// 生日网站的内容都在这里。保存后刷新本地预览就能看到变化。
// 手写图示例  title: { text: "生日快乐", src: "assets/home/title.png" },
// 换行用 \n。图标、照片和音乐留空时，网页会使用原来的示例。
const greeting = {
  // 首页 · assets/home/
  title: "生日快乐",
  collect: "收下这颗心",
  returnHome: "回到主页",
  goWish: "去许愿吧",
  seeAgain: "再看生日祝福",

  surprises: [
    // 第 1 份 · assets/01/
    {
      label: "一封小信",
      title: "和高中的你",
      icon: "assets/01/icon.webp",
      photo: "assets/01/44044.jpg",  // 例如 ["assets/01/a.jpg", "assets/01/b.jpg"]，纯文字用 false
      music: "zaiyiqi.MP3",  // 课桌
      caption: "一切开始的地方",
      body: {
        src: "assets/01/IMG_1323.jpg",
        text: "“与你相遇好幸运”就是我最想说的话了，很庆幸高中我的那一次换班选择呢，让我们的故事有了开始",
        paper: { width: 480, height: 307, viewBox: "60 40 354 229" }
      }
    },

    // 第 2 份 · assets/02/
    {
      label: "拍立得回忆",
      title: "和你的每一次见面",
      icon: "assets/02/icon.webp",
      photo: "assets/02/IMG_5561.jpg",
      music: "soulmate.MP3",  // 公交车
      caption: "还记得这一天吗，好可爱呀",
      body: {
        src: "assets/02/IMG_1324.jpg",
        text: "后来我最期待的就是这趟公交车啦，它总能把你带到我面前，我们出去了一次又一次，在每个晚上都聊到深夜",
        paper: { width: 1206, height: 903, viewBox: "76 142 1022 582" }
      }
    },

    // 第 3 份 · assets/03/
    {
      label: "一份小礼物",
      title: "和你的异国时光",
      icon: "assets/03/icon-v2.webp",
      photo: "assets/03/IMG_4851.jpg",
      music: "yeah.MP3",  // 手机通话
      caption: "终于见面啦",
      body: {
        src: "assets/03/IMG_1325.jpg",
        text: "我们都来到了更远的地方，虽然很多时候只能通过电话和微信联系，见面也显得更加珍贵了，可是这让我觉得你更重要了",
        paper: { width: 1206, height: 812, viewBox: "76 132 1054 565" }
      }
    },

    // 第 4 份 · assets/04/
    {
      label: "悄悄的心愿",
      title: "和未来的你",
      icon: "assets/04/icon.webp",
      photo: "assets/04/IMG_5013.jpg",
      music: "olderyou.MP3",  // 小猫小狗
      caption: "未来的合照再来替换着一张吧",
      body: {
        src: "assets/04/IMG_1326.jpg",
        text: "就像那个图标一样，我说过的话都是真心的，我想和你未来也可以一直在一起，再给你庆祝一个又一个的生日",
        paper: { width: 1206, height: 803, viewBox: "75 134 1057 526" }
      }
    }
  ],

  // 四叶草、许愿和最后的祝福 · assets/finale/
  clover: "变成一份幸运",
  wish: "许个愿吧",
  quiet: "不用告诉我，愿它悄悄实现",
  ready: "我许好愿啦",
  blow: "吹灭蜡烛吧",
  listen: "开启麦克风吹气",
  hold: "长按吹灭",
  again: "再吹一次",
  review: "重温回忆",
  finale: "生日快乐呀",
  // 信纸按这里的顺序翻页，保留原图背景和比例。
  letter: [
    "assets/finale/IMG_1338.webp",
    "assets/finale/IMG_1340.webp",
    "assets/finale/IMG_1339.webp",
    "assets/finale/IMG_1341.webp",
    "assets/finale/IMG_1342.webp"
  ],
  birthdaySong: "HBD.MP3"  // 吹灭蜡烛后的生日歌
};
