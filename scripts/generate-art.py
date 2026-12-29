"""Generate original Flappy Block launch artwork with the Python standard library."""
import math
import struct
import zlib
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / 'assets' / 'branding'
OUT.mkdir(parents=True, exist_ok=True)

def rounded(x, y, cx, cy, halfw, halfh, radius):
    qx = max(abs(x-cx) - (halfw-radius), 0)
    qy = max(abs(y-cy) - (halfh-radius), 0)
    return qx*qx + qy*qy <= radius*radius

def ellipse(x, y, cx, cy, rx, ry):
    return ((x-cx)/rx)**2 + ((y-cy)/ry)**2 <= 1

def art(x, y, transparent):
    if transparent:
        color = (0, 0, 0, 0)
    else:
        color = (int(156-35*y), int(217-28*y), int(250-10*y), 255)
        if y > .88 + .018*math.cos(x*12):
            color = (106, 184, 219, 255)
    d = math.hypot(x-.5, y-.49)
    if d < .355:
        color = (185, 229, 250, 255) if transparent else (181, 226, 248, 255)
    if .326 < d < .332:
        color = (218, 244, 255, 255)
    # Rotate the block slightly around its center.
    a = -.13
    dx, dy = x-.5, y-.49
    u = .5 + dx*math.cos(a) - dy*math.sin(a)
    v = .49 + dx*math.sin(a) + dy*math.cos(a)
    if rounded(u,v,.5,.515,.225,.22,.065): color = (134, 87, 33, 255)
    if rounded(u,v,.5,.49,.225,.22,.065): color = (170, 113, 37, 255)
    if rounded(u,v,.5,.482,.208,.202,.055): color = (255, 211, 78, 255)
    if rounded(u,v,.457,.327,.084,.014,.014): color = (255, 239, 164, 255)
    for eye in (.423, .566):
        if ellipse(u,v,eye,.484,.055,.073): color = (255, 249, 233, 255)
        if ellipse(u,v,eye+.018,.486,.023,.039): color = (23, 60, 98, 255)
    if rounded(u,v,.501,.607,.035,.014,.014): color = (23, 60, 98, 255)
    for sx, sy, r in ((.18,.43,.015),(.22,.49,.023),(.27,.54,.03),(.79,.26,.016)):
        if rounded(x,y,sx,sy,r,r,r*.38): color = (255, 240, 165, 255)
    return color

def png(path, size, transparent):
    raw = bytearray()
    for row in range(size):
        raw.append(0)
        y = (row+.5)/size
        for col in range(size):
            raw.extend(art((col+.5)/size, y, transparent))
    def chunk(kind, data):
        return struct.pack('!I',len(data)) + kind + data + struct.pack('!I',zlib.crc32(kind+data)&0xffffffff)
    content = b'\x89PNG\r\n\x1a\n'
    content += chunk(b'IHDR',struct.pack('!2I5B',size,size,8,6,0,0,0))
    content += chunk(b'IDAT',zlib.compress(bytes(raw),9))
    content += chunk(b'IEND',b'')
    path.write_bytes(content)

png(OUT / 'icon.png', 1024, False)
png(OUT / 'launch.png', 512, True)
