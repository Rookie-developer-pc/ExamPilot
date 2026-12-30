"""Render the ExamPilot mobile walk-through with an excerpt of the supplied demo.
Run in the repo: python web/v14/film.py original.mp4 shots-folder new-output.mp4
Requires Pillow, imageio-ffmpeg, Microsoft YaHei, 390px 2x mobile captures.
"""
import sys, math, subprocess as sp, functools, pathlib, os
from PIL import Image, ImageDraw, ImageFont, ImageOps
import imageio_ffmpeg
from pathlib import Path
ff=imageio_ffmpeg.get_ffmpeg_exe()
original,shots,out=map(Path,sys.argv[1:4])
W,H=720,1280
pine='#103e31'; deep='#0b3027'; gold='#ffdb71'; mint='#9ae5c1'; paper='#fcfbf3'; white='#ffffff'; grey='#49665c'
@functools.lru_cache(None)
def font(size,bold):
    return ImageFont.truetype('C:/Windows/Fonts/msyh'+('bd' if bold else '')+'.ttc',size)
def label(x,y,s,size,color=pine,bold=True,a='lm'):
    f=font(size,bold)
    length=f.getlength(s)
    if a=='lm':assert x+length<719,(s,length)
    if a=='mm':assert length<686,(s,length)
    d.text((x,y),s,color,font=f,anchor=a)
def box(coords,r,fill,stroke=None,w=1):d.rounded_rectangle(coords,r,fill,stroke,w)
def circle(x,y,r,c,stroke=None,w=1):d.ellipse((x-r,y-r,x+r,y+r),c,stroke,w)
def ease(u):
    u=max(0,min(1,u));return u*u*(3-2*u)
def tap(t,at,x,y,hold=.6):
    k=(t-at)/hold
    if not 0<=k<=1:return
    size=(1-k)*8+13
    circle(x,y,int(20+k*36),None,'#f5a426',4)
    circle(x,y,int(size),'#ffcb57',deep,3)
    circle(x,y,7,white)
def brand(s):
    d.polygon([(45,67),(98,49),(81,98),(72,80),(88,60),(68,76)],gold)
    label(111,71,'ExamPilot',35,white)
    label(674,72,s,25,mint,True,'rm')
    d.line((46,121,674,121),'#427560',2)
def title(s,h):
    label(43,193,s,46,paper)
    label(41,277,h,60,gold)
def note(a,b):
    label(360,1082,a,34,white,True,'mm')
    label(360,1144,b,27,'#c1e4d0',False,'mm')
def chat(t):
    box((38,366,682,987),35,paper)
    label(78,423,'新对话',37)
    label(644,423,'手机操作示意',22,grey,False,'rm')
    d.line((76,470,644,470),'#d2dfd3',2)
    sent=t>=21.1
    if sent:
        box((154,527,642,741),25,pine)
        label(185,576,'平衡二叉树例题.png',26,mint)
        label(185,638,'请用中文担任我的期末复习',29,white)
        label(185,686,'导师。请按这页题目讲解…',29,white)
        label(82,824,'正在生成讲解',31)
        for i in range(3):circle(288+i*25,824-7*math.sin((t-21.1)*7-i),6,pine)
        return
    typed=t>=16.8
    attach=t>=19.6
    box((68,615,652,933),29,white,'#6c9284',3)
    if not typed:
        label(101,679,'发消息',32,'#738779',False)
        if t>13.7:d.line((96,652,96,704),pine,4)
        if t>=15.1:
            box((86,504,287,586),17,'#142823')
            d.polygon([(140,580),(161,604),(182,580)],'#142823')
            label(183,545,'粘贴',34,white,True,'mm')
        tap(t,13.8,170,681,1.3);tap(t,16.2,232,547)
    else:
        if attach:
            box((96,640,563,715),12,'#e6f1e7')
            label(121,678,'平衡二叉树例题.png',26)
        y=757 if attach else 687
        label(100,y,'请直接在本次对话里用中文担任',30)
        label(100,y+49,'我的期末复习导师。以下是…',30)
    circle(139,874,37,paper,pine,2)
    for a in [(120,874,158,874),(139,855,139,893)]:d.line(a,pine,4)
    circle(576,874,39,pine if typed else '#b0beb4')
    d.line([(576,895),(576,854)],white,5);d.line([(557,873),(576,853),(595,873)],white,5)
    tap(t,18.8,151,877,.8);tap(t,20.55,589,878,.55)
def capture(name,top,focus=None):
    frame=imgs[name].crop((0,top*2,780,top*2+730)).resize((650,608),Image.Resampling.LANCZOS)
    mask=Image.new('L',frame.size);ImageDraw.Draw(mask).rounded_rectangle((0,0,649,607),28,fill=255)
    im.paste(frame,(35,370),mask)
    if focus:
        x,y,w,h=focus
        box((35+x*5/3-5,370+(y-top)*5/3-5,35+(x+w)*5/3+5,370+(y+h-top)*5/3+5),16,None,'#ff9828',5)
def backdrop():
    raw=Image.new('RGB',(1,1280))
    for y in range(1280):
        k=(y/1280)
        raw.putpixel((0,y),(int(19-10*k),int(73-32*k),int(54-22*k)))
    bg=raw.resize((720,1280))
    for x in range(12,720,32):
        for y in range(20,1280,32):ImageDraw.Draw(bg).ellipse((x,y,x+2,y+2),'#235141')
    return bg
bg=backdrop()
imgs={k:Image.open(shots/(k+'.png')).convert('RGB') for k in ['start','choose','doubao','own','after']}
def draw(t):
    global im,d
    im=bg.copy();d=ImageDraw.Draw(im)
    if t<2.5:
        brand('新手演示   /   34 秒')
        label(44,226,'打开 AI 之后，',59,white)
        label(40,330,'还要自己写吗？',76,gold)
        box((47,510,665,849),38,paper)
        label(88,591,'不用，提问已经写好了。',43)
        box((88,680,617,788),22,pine)
        label(352,734,'复制提问，看下一步 →',36,white,True,'mm')
        tap(t,1.55,543,756,.8)
        note('接下来，跟着我点一遍','用你平时聊天的 AI 就行')
    elif t<5:
        brand('01   /   选任务');title('比如，课件看不懂','选「这章没听懂」')
        capture('start',205,(18,289,173,62));tap(t,4.1,275,570,.82)
        note('先选你遇到的问题','想让 AI 画图讲题，就选第一项')
    elif t<8.3:
        brand('02   /   选平台')
        title('用你熟悉的 AI','这里选「豆包」' if t<6.7 else '点「用我的资料」')
        capture('choose' if t<6.45 else ('doubao' if t<7.92 else 'own'),0,(195,107,156,41) if t<6.7 else (124,239,71,35))
        tap(t,5.85,535,586);tap(t,7.3,336,813,.62)
        note('课件留到 AI 对话里发','手边没课件，也可以选「用例题试试」')
    elif t<11:
        brand('02   /   复制提问');title('选填项可以先跳过','点绿色的复制按钮')
        capture('own',273,(31,528,321,51));tap(t,10.15,554,847,.8)
        note('整段提问就复制好了','浏览器限制复制时，按提示全选并复制')
    elif t<13.8:
        brand('03   /   切换应用');title('看到「已复制」','去豆包开新对话')
        capture('after',145,(66,269,242,29))
        note('直接切换到手机里的豆包','也可以点「打开豆包网页版」')
    elif t<22:
        brand('03   /   粘贴并发送')
        if t<15.2:title('在 AI 的新对话里','长按输入框')
        elif t<16.8:title('等菜单出现','点「粘贴」')
        elif t<18.5:title('看到整段文字','不用重新打字')
        elif t<20.18:title('用自己的资料','点 ＋ 附上题目')
        else:title('核对文字和附件','点箭头发送')
        chat(t)
        if t<16.8:note('手机长按，电脑用快捷键','Windows 按 Ctrl + V，Mac 按 ⌘ + V')
        elif t<18.5:note('提问已经粘贴到这里了','先别急着发送，看看要不要附资料')
        elif t<20.18:note('这里附一张例题截图','选择自带例题的同学，跳过这一步')
        else:note('接着看一道图解示例','插入 78 后，为什么先调整 34？')
    elif t>=32:
        brand('轮到你了')
        label(40,289,'回到 ExamPilot',60,white)
        label(40,399,'试一题吧！',84,gold)
        for i,x in enumerate(['选任务，复制提问','在 AI 里粘贴','附上题目，发送']):
            circle(91,622+115*i,32,gold)
            label(91,621+115*i,str(i+1),32,pine,True,'mm')
            label(155,619+115*i,x,41,white)
        label(360,1095,'exampilot.bot.cd',36,mint,True,'mm')
    d.line((48,1213,672,1213),'#3f7059',6)
    d.line((48,1213,48+round(624*t/34),1213),gold,6)
    return im
if '--frames' in sys.argv:
    for n in (1.7,4.3,6.1,7.6,10.5,12,14.2,16.45,17,19,20.9,21.5,33):
        draw(n).save(shots/f'frame{n}.png')
    sys.exit()
# Use ten seconds of the supplied tree explanation in the original sequence.
# Re-time the pointer cues from the original soundtrack to the new button presses.
cues=[(0.0,0.46,0),(5.45,5.72,4.15),(5.45,5.72,5.96),(5.45,5.72,7.5),(0,0.53,10.4),(5.45,5.72,15.1),(5.45,5.72,16.4),(5.45,5.72,19.1),(0.5,0.85,20.8),(9,19,22),(0,0.47,32)]
chain=['[0:v]split=2[h][t]','[h]trim=end=22,setpts=PTS-STARTPTS,format=yuv420p[head]','[1:v]trim=start=9:end=19,setpts=PTS-STARTPTS,scale=720:1280:flags=lanczos,setsar=1,format=yuv420p[tree]','[t]trim=start=22,setpts=PTS-STARTPTS,format=yuv420p[tail]','[head][tree][tail]concat=n=3:v=1:a=0[v]']
for i,(a,b,st) in enumerate(cues):
    chain.append(f'[1:a]atrim=start={a}:end={b},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st={b-a-.04}:d=0.04,adelay={int(st*1000)}:all=1[a{i}]')
chain.append(''.join(f'[a{i}]' for i in range(len(cues)))+f'amix=inputs={len(cues)}:normalize=0,volume=0.7,apad=whole_dur=34[a]')
command=[ff,'-loglevel','error','-n','-f','rawvideo','-pix_fmt','rgb24','-s','720x1280','-r','30','-i','pipe:0','-i',str(original),'-filter_complex',';'.join(chain),'-map','[v]','-map','[a]','-t','34','-map_metadata','-1','-c:v','libx264','-preset','medium','-threads','4','-crf','19','-pix_fmt','yuv420p','-g','60','-movflags','+faststart','-c:a','aac','-b:a','96k',str(out)]
assert not out.exists()
with sp.Popen(command,stdin=sp.PIPE) as p:
    for i in range(720):
        p.stdin.write(draw(i/30+(10 if i>=660 else 0)).tobytes())
    p.stdin.close()
    assert p.wait()==0
print(out,out.stat().st_size)
