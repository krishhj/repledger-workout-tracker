"""Generate the RepLedger white-dumbbell icons without external dependencies."""
import math
import struct
import zlib
from pathlib import Path

root = Path(__file__).resolve().parent.parent
rects = [(48,84,96,24,3),(35,61,24,70,4),(21,74,14,44,3),
         (133,61,24,70,4),(157,74,14,44,3)]
svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><rect x="4" y="4" width="184" height="184" rx="20" fill="#171715" stroke="#f8e34a" stroke-width="8"/><g fill="#ffffff" transform="rotate(-35 96 96)">' + ''.join(
    f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}"/>' for x,y,w,h,r in rects
) + '</g></svg>\n'
(root/'icon-white.svg').write_text(svg)
angle = math.radians(35)
cosine, sine = math.cos(angle), math.sin(angle)
def inside(x,y,left,top,width,height,radius):
    if not (left <= x <= left+width and top <= y <= top+height):
        return False
    cx = min(max(x,left+radius),left+width-radius)
    cy = min(max(y,top+radius),top+height-radius)
    return (x-cx)**2+(y-cy)**2 <= radius**2

def color(x,y):
    if not inside(x,y,0,0,192,192,24):
        return (0,0,0,0)
    if not inside(x,y,8,8,176,176,16):
        return (248,227,74,255)
    u=(x-96)*cosine-(y-96)*sine+96
    v=(x-96)*sine+(y-96)*cosine+96
    if any(inside(u,v,*rect) for rect in rects):
        return (255,255,255,255)
    return (23,23,21,255)

def chunk(kind,data):
    return struct.pack('!I',len(data))+kind+data+struct.pack('!I',zlib.crc32(kind+data)&0xffffffff)
for size in (192,512):
    rows=[]
    for y in range(size):
        row=bytearray([0])
        for x in range(size):
            samples=[color((x+dx)*192/size,(y+dy)*192/size) for dx,dy in ((.25,.25),(.75,.25),(.25,.75),(.75,.75))]
            row.extend(round(sum(c[channel] for c in samples)/4) for channel in range(4))
        rows.append(row)
    png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('!2I5B',size,size,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(b''.join(rows)))+chunk(b'IEND',b'')
    (root/f'icon-white-{size}.png').write_bytes(png)
