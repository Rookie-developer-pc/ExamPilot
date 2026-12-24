"""Separate student papers, answer keys, and post-exam revision sheets."""
import io
from pathlib import Path

def export(p,kind):
    if kind not in ('paper','key','pdf'):raise ValueError('未知格式')
    if kind!='paper' and not p['closed']:raise ValueError('请交卷后查看答案与速记')
    buf=io.BytesIO()
    if kind=='pdf':
        from reportlab.pdfgen.canvas import Canvas
        from reportlab.pdfbase import pdfmetrics
        from reportlab.pdfbase.ttfonts import TTFont
        from reportlab.pdfbase.cidfonts import UnicodeCIDFont
        font=Path('C:/Windows/Fonts/simhei.ttf')
        if font.exists():
            pdfmetrics.registerFont(TTFont('StudyCN',str(font)));face='StudyCN'
        else:
            pdfmetrics.registerFont(UnicodeCIDFont('STSong-Light'));face='STSong-Light'
        page=Canvas(buf,pagesize=(612,792));page.setTitle('ExamPilot')
        y=736
        def line(text,size=12,ink='#1A3349'):
            nonlocal y
            for para in str(text).splitlines():
                part=''
                for ch in para+'\n':
                    if ch=='\n' or pdfmetrics.stringWidth(part+ch,face,size)>500:
                        if y<58:page.showPage();y=736
                        page.setFillColor(ink);page.setFont(face,size);page.drawString(54,y,part)
                        y-=size+7;part=''
                    part+=ch
        line(p['course']+' / 考前速记',19)
        line('合上答案先回忆，再对照公式和解题依据。',11)
        used=set()
        for q in p['questions']:
            if (q['topic'],q['why']) in used:continue
            used.add((q['topic'],q['why']))
            if y<145:page.showPage();y=736
            y-=10;line('第'+q['id']+'题  '+q['topic'],14,'#12665A');line(q['stem'])
            line(q['why']);line('材料  '+q['source'],10,'#536779')
        page.save()
    else:
        from docx import Document
        from docx.shared import Pt, Inches, RGBColor
        from docx.oxml.ns import qn
        doc=Document();sec=doc.sections[0]
        sec.page_height=Inches(11);sec.page_width=Inches(8.5)
        sec.left_margin=sec.right_margin=sec.top_margin=sec.bottom_margin=Inches(1)
        for key,sz in (('Normal',12),('Title',18),('Heading 1',15)):
            st=doc.styles[key];st.font.name='Times New Roman';st.font.size=Pt(sz)
            st.font.color.rgb=RGBColor.from_string('000000')
            st.element.rPr.rFonts.set(qn('w:eastAsia'),'宋体')
            st.paragraph_format.line_spacing=1.1;st.paragraph_format.space_after=Pt(6)
        doc.add_heading(p['course']+('模拟试卷' if kind=='paper' else '参考答案与解析'),0)
        doc.add_paragraph(f"共 {len(p['questions'])} 题，合计 {p['spec']['total']:g} 分。")
        last=None
        for q in p['questions']:
            if q['type']!=last:
                doc.add_heading(q['type']+'题',1);last=q['type']
            line=doc.add_paragraph(f"{q['id']}. （{q['points']:g} 分）"+q['stem'])
            line.paragraph_format.keep_together=True
            if kind=='key':
                line.paragraph_format.keep_with_next=True
                doc.add_paragraph('参考答案  '+q['answer']+'\n'+q['why']+'\n依据  '+q['source'])
            elif q['choices']:
                line.paragraph_format.keep_with_next=True
                doc.add_paragraph('     '.join(chr(65+j)+'. '+a for j,a in enumerate(q['choices'])))
            else:line.paragraph_format.space_after=Pt(34)
        doc.save(buf)
    return buf.getvalue()
