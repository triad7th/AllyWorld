#!/usr/bin/env python3
"""Redraw the AllyWorld brand images from the logo pieces the games open with.

The pieces and their places are AllyStation's (`game/assets/ui/hello/`,
`game/src/boot/ally_logo.gd`). Only needed when the logo itself changes:
python3 scripts/brand_art.py [path to AllyStation]. Needs Google Chrome."""
from pathlib import Path
import struct, subprocess, sys, tempfile
ROOT = Path(__file__).resolve().parents[1]
PIECES = (Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT.parent/'AllyStation')/'game/assets/ui/hello'
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
YELLOW, INK = '#fdd903', '#0a0a3a'
# Each piece's middle, from the logo's middle. The pieces are stored at twice their size.
PLACES = {'a':(-565.5,-18),'l1':(-410.5,-36),'l2':(-320,-36),'y':(-201.5,50),'w':(24.5,-20),'o':(224.5,16),'r':(368.5,14),'l3':(463,-21.5),'d':(590.5,-22.5),'eye1':(-415.5,-114.5),'eye2':(-312,-114.5),'smile':(-364.5,-66)}
FRIENDS = ['l1','l2','eye1','eye2','smile']
LOGO = (1376, 372)

def pieces(names, x, y, zoom):
    """The named pieces, with the logo's middle at x, y."""
    out = ''
    for name in names:
        file = PIECES/f'{name}.png'
        w, h = (v/2 for v in struct.unpack('>II', file.read_bytes()[16:24]))
        px, py = PLACES[name]
        out += f'<img src="{file.as_uri()}" style="position:absolute;left:{x+(px-w/2)*zoom}px;top:{y+(py-h/2)*zoom}px;width:{w*zoom}px">'
    return out

def friends(size):
    zoom = size/355
    return pieces(FRIENDS, size/2+365.2*zoom, size/2+36*zoom, zoom)

def draw(target, width, height, body):
    with tempfile.TemporaryDirectory() as tmp:
        page = Path(tmp)/'page.html'
        page.write_text(f'<!doctype html><meta charset="utf-8"><style>body{{margin:0;overflow:hidden}}</style>{body}')
        subprocess.run([CHROME,'--headless=new',f'--user-data-dir={tmp}/profile','--allow-file-access-from-files','--hide-scrollbars','--force-device-scale-factor=1','--default-background-color=00000000',f'--window-size={width},{height}',f'--screenshot={ROOT/target}',page.as_uri()], check=True, capture_output=True, timeout=60)
    print(target)

def box(width, height, radius=0):
    return f'<div style="position:absolute;width:{width}px;height:{height}px;border-radius:{radius}px;background:{YELLOW}"></div>'

def main():
    zoom = 480/LOGO[0]
    draw('assets/brand/allyworld-logo.png', 480, 130, pieces(PLACES, 240, 65, zoom))
    draw('assets/brand/favicon.png', 96, 96, box(96,96,24)+friends(96))
    draw('assets/brand/apple-touch-icon.png', 180, 180, box(180,180)+friends(180))
    line = f'position:absolute;width:1200px;text-align:center;color:{INK};font-family:Arial Rounded MT Bold'
    draw('assets/social/allyworld-share-v2.png', 1200, 630, box(1200,630)+pieces(PLACES,600,245,0.66)
         + f'<div style="{line};top:428px;font-size:50px">Make time for what you love.</div><div style="{line};top:506px;font-size:30px">Everyday tools. Music. Games.</div>')
if __name__ == '__main__': main()
