"""Generate a QR code for the fixed public share URL, with a four-module quiet zone."""
from pathlib import Path
from reportlab.graphics.barcode.qrencoder import QRCode, QRErrorCorrectLevel
from PIL import Image

url = 'https://rookie-developer-pc.github.io/ExamPilot/'
qr = QRCode(4, QRErrorCorrectLevel.M)
qr.addData(url)
qr.make()
n = qr.getModuleCount()
matrix = Image.new('RGB',(n+8,n+8),'white')
for y in range(n):
    for x in range(n):
        if qr.isDark(y,x):
            matrix.putpixel((x+4,y+4),(17,60,48))
out = Path(__file__).resolve().parents[1]/'docs'/'ExamPilot-QR.png'
with out.open('xb') as f:
    matrix.resize(((n+8)*16,)*2, Image.Resampling.NEAREST).save(f,format='PNG')
