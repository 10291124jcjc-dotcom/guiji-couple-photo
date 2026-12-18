# 要是那时候就认识你

把现在的另一半，放进你们还没认识时的照片里。

**左边是独照，右边是加入伴侣后的合照。** 点击任意一张可查看高清 PNG。六组样片使用同一对虚构情侣，独照和合照均由 ImageGen 生成。

[下载 Skill](https://github.com/10291124jcjc-dotcom/guiji-couple-photo/releases/download/v1.0.0/guiji-couple-photo.zip) · [下载离线翻页相册](https://github.com/10291124jcjc-dotcom/guiji-couple-photo/releases/download/v1.0.0/couple-album.html) · [怎么用自己的照片](#怎么用自己的照片)

### 01　海边

<table>
  <tr><th width="50%">独照</th><th width="50%">合照</th></tr>
  <tr>
    <td><a href="examples/01-beach/before.png"><img src="examples/preview/01.jpg" width="450" alt="海边独照，他走在前面，回过头。"></a></td>
    <td><a href="examples/01-beach/after.png"><img src="examples/preview/02.jpg" width="450" alt="海边合照，她也回过头，风把头发吹乱了。"></a></td>
  </tr>
</table>

### 02　咖啡馆

<table>
  <tr><th width="50%">独照</th><th width="50%">合照</th></tr>
  <tr>
    <td><a href="examples/02-cafe/before.png"><img src="examples/preview/03.jpg" width="450" alt="咖啡馆独照，窗边有一把空椅子。"></a></td>
    <td><a href="examples/02-cafe/after.png"><img src="examples/preview/04.jpg" width="450" alt="咖啡馆合照，她坐在那儿，转身对镜头笑。"></a></td>
  </tr>
</table>

### 03　观景台

<table>
  <tr><th width="50%">独照</th><th width="50%">合照</th></tr>
  <tr>
    <td><a href="examples/03-lookout/before.png"><img src="examples/preview/05.jpg" width="450" alt="观景台独照，他抬手挡着太阳，另一只手垂在身边。"></a></td>
    <td><a href="examples/03-lookout/after.png"><img src="examples/preview/06.jpg" width="450" alt="观景台合照，两个人牵着手看远山。"></a></td>
  </tr>
</table>

### 04　夜巷

<table>
  <tr><th width="50%">独照</th><th width="50%">合照</th></tr>
  <tr>
    <td><a href="examples/04-alley/before.png"><img src="examples/preview/07.jpg" width="450" alt="夜巷独照，他躺在路灯下，拿胳膊挡着眼睛。"></a></td>
    <td><a href="examples/04-alley/after.png"><img src="examples/preview/08.jpg" width="450" alt="夜巷合照，她也跟着躺下，举起手机偷笑。"></a></td>
  </tr>
</table>

### 05　砖墙

<table>
  <tr><th width="50%">独照</th><th width="50%">合照</th></tr>
  <tr>
    <td><a href="examples/05-corridor/before.png"><img src="examples/preview/09.jpg" width="450" alt="砖墙独照，他站在墙边，歪着头。"></a></td>
    <td><a href="examples/05-corridor/after.png"><img src="examples/preview/10.jpg" width="450" alt="砖墙合照，她站到前面，学他的样子。"></a></td>
  </tr>
</table>

### 06　夜车

<table>
  <tr><th width="50%">独照</th><th width="50%">合照</th></tr>
  <tr>
    <td><a href="examples/06-night-ride/before.png"><img src="examples/preview/11.jpg" width="450" alt="夜车独照，车窗外的路灯亮着，他打起瞌睡。"></a></td>
    <td><a href="examples/06-night-ride/after.png"><img src="examples/preview/12.jpg" width="450" alt="夜车合照，她把头靠在他肩上。"></a></td>
  </tr>
</table>

## 怎么用自己的照片

准备一张或多张旧照，再选一张伴侣五官清楚的照片。手头有侧脸、全身照也可以一起给。已有的独照直接用作底图，只为要加入的人制作身份参考。仅有一张正脸照时，没拍到的侧面、背面和体态会由模型推测。

先从[发布页下载 Skill](https://github.com/10291124jcjc-dotcom/guiji-couple-photo/releases/download/v1.0.0/guiji-couple-photo.zip)，解压后把包含 `SKILL.md` 的 `guiji-couple-photo` 文件夹放到 Codex 的 `~/.codex/skills/` 下。新开一个能用 ImageGen 的会话，上传图片，试着这样说。

> 用 $guiji-couple-photo 把我现在的男朋友加进两张旧照。第一张是我站在车站，第二张是当天下午的咖啡馆，第三张是他的自拍。他站在我右边看我手里的车票，进店后把外套脱掉，内搭和眼镜保持一致。先给我看车站那张。

也可以一次做完整组。

> 用 $guiji-couple-photo 把最后一张照片里的她加到前面几张独照里。保留我的动作和原来的构图。请按当时的天气、场合给她搭配衣服。按原顺序把每张独照和合照放在一起，做成离线相册。

## 怎么让两个人像在同一刻被拍下

- **先看空位。** 窗边有一把空椅子，就让她坐在那里回头。观景台上，他的手自然垂着，就从手腕的位置倒推她站在哪儿。
- **按行程搭衣服。** 这组样片里，咖啡馆和砖墙安排在同一天。做砖墙合照时，额外引用窗边的合照，只沿用灰开衫、波点裙、凉鞋和发型。
- **跟着光线走。** 在夜车里，让帽檐投下的暗影留在脸上。对比前后两张时，留意肩膀有没有移动、靠上去的脸有没有悬空。

[制作流程](SKILL.md) · [三视图与合成提示词](references/prompts.md) · [六组穿搭和互动设计](references/scenes.md)

## 在本地做一份可翻页的相册

下载上面的离线相册，用浏览器打开。点击照片或左右滑动可翻页，点下方按钮或按 **C** 可在同组的独照和合照间切换。

如果已经下载完整仓库，在仓库根目录用 Node.js 运行下面的命令即可从 [12 张样片](examples/pairs.json) 生成相册，无需安装额外依赖。

```sh
node scripts/album.cjs examples/pairs.json couple-album.html
```

脚本只负责把现成的照片排成相册。照片合成在支持图像编辑的会话中完成。使用自己的 JPG、PNG 或 WebP 照片时，请参考[相册清单格式](references/album.md)，把清单和照片保存在仓库外的个人目录。输出文件已存在时，请换个文件名。

使用本人或获准使用的照片。合成后检查脸、手和背景，局部细节可能发生变化。离线相册会保留图片的原始字节，分享前留意照片里的位置等元数据。
