"""Draw small layered precedence diagrams with Pillow. No network, no overwrite."""
import argparse
from pathlib import Path
from math import hypot
from PIL import Image, ImageDraw, ImageFont

def draw(title, nodes, links, path, font=None):
    if not 1 <= len(nodes) <= 16:
        raise ValueError("请分成较小的例子")
    parents = {key: set() for key in nodes}
    for start, end in links:
        if start not in nodes or end not in nodes:
            raise ValueError("边引用了未定义的节点")
        parents[end].add(start)
    levels = {}
    while len(levels) < len(nodes):
        ready = [k for k in nodes if k not in levels and parents[k].issubset(levels)]
        if not ready:
            raise ValueError("前趋关系有环，请核对题意")
        for k in ready:
            levels[k] = 1 + max((levels[x] for x in parents[k]), default=-1)
    if any(levels[b] != levels[a]+1 for a,b in links):
        raise ValueError("存在跨层连线，请改用 Mermaid 保留全部边")
    layers = [[k for k in nodes if levels[k] == j] for j in range(max(levels.values())+1)]
    if len(layers)>5 or max(map(len,layers))>4:
        raise ValueError("图过宽或过高，请改用 Mermaid 或拆分")
    fontpaths = [font] if font else ["msyh.ttc","/System/Library/Fonts/PingFang.ttc",
                      "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc"]
    for f in fontpaths:
        try:
            large, body, small = [ImageFont.truetype(f, s) for s in (40,33,25)]
            break
        except OSError:
            continue
    else:
        raise ValueError("请用 --font 指定本地中文字体")
    box = max(230, int(max(body.getlength(v) for v in nodes.values()))+56)
    if box>400:
        raise ValueError("请缩短节点标签")
    width = max(880, round(large.getlength(title))+120, len(layers)*(box+128))
    height = 150 + 170*max(map(len,layers))
    im = Image.new("RGB",(width,height),"#F6F9FC")
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((46,42,55,88),4,fill="#158475")
    d.text((77,63),title,font=large,anchor="lm",fill="#133653")
    pos = {}
    for i,group in enumerate(layers):
        for j,key in enumerate(group):
            pos[key] = (round(width/2+(i-(len(layers)-1)/2)*(box+128)),
                        round((height+110)/2+(j-(len(group)-1)/2)*170))
    for a,b in links:
        x,y=pos[a]; u,v=pos[b]
        x+=box//2; u-=box//2+5
        length=hypot(u-x,v-y)
        dx,dy=(u-x)/length,(v-y)/length
        ink="#45627A"
        d.line((x,y,u-9*dx,v-9*dy),fill=ink,width=5)
        d.polygon([(u,v),(u-22*dx+11*dy,v-22*dy-11*dx),
                   (u-22*dx-11*dy,v-22*dy+11*dx)],fill=ink)
    for k,(x,y) in pos.items():
        label=nodes[k]
        bg,fg=("#E0EBFB","#214D83")
        if "完成" in label and "未完成" not in label or "已就绪" in label:
            bg,fg="#D6F2E9","#11634F"
        elif any(w in label for w in ("等待","未完成","进行中")):
            bg,fg="#FFEDCF","#8C4B09"
        elif len(parents[k])>=2:
            bg,fg="#D6F2E9","#11634F"
        d.rounded_rectangle((x-box//2,y-59,x+box//2,y+59),20,fill=bg,outline=fg,width=2)
        d.text((x,y-26),k,font=small,anchor="mm",fill=fg)
        d.text((x,y+17),label,font=body,anchor="mm",fill=fg)
    with Path(path).open("xb") as out:
        im.save(out,format="PNG")

if __name__=="__main__":
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument("file",type=Path)
    cli.add_argument("title")
    cli.add_argument("--node",nargs=2,action="append",required=True)
    cli.add_argument("--edge",nargs=2,action="append",default=[])
    cli.add_argument("--font")
    a=cli.parse_args()
    if len(a.node)!=len(dict(a.node)):
        cli.error("节点编号重复")
    draw(a.title,dict(a.node),a.edge,a.file,a.font)
    print(a.file.resolve())
