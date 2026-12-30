"""Раскраска серых рисунков слотов: щит, украшения, особые предметы, спутники, плащи, крылья.

python tools/art/painted.py [имена через запятую] [качества через запятую]
Серый рисунок из img/planner делится на материалы: металл, камень, ткань. У каждого качества свои цвета.
"""
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
from garments import cloak, wings  # noqa: E402
from gems import GEMS  # noqa: E402
from icons import ROOT, finish, fit, to_image, trim  # noqa: E402
from trinkets import painted  # noqa: E402

OUT = ROOT / 'img/gear'
ICON_NAMES = ['shield', 'backpack', 'spirit', 'pet', 'cloak', 'talisman-tree', 'relic-scroll', 'charm-feather', *GEMS]


def bake(job):
    name, q = job
    if name == 'wings':
        im = trim(to_image(wings(q)), 30)
        if q == 7 and (OUT / 'body/wings-7.webp').exists():  # драконьи крылья снимает render.mjs
            im = trim(Image.open(OUT / 'body/wings-7.webp').convert('RGBA'), 30)
        else:
            im.save(OUT / f'body/wings-{q}.webp', quality=84, method=4)
    else:
        im = trim(to_image(cloak(q) if name == 'cloak' else painted(name, q)), 30)
        if name == 'cloak':
            im.save(OUT / f'body/cloak-{q}.webp', quality=84, method=4)
    finish(fit(im, pad=10), OUT / f'icon/{name}-{q}.webp')


if __name__ == '__main__':
    names = sys.argv[1].split(',') if len(sys.argv) > 1 else [*ICON_NAMES, 'wings']
    qs = [int(x) for x in sys.argv[2].split(',')] if len(sys.argv) > 2 else range(11)
    with ProcessPoolExecutor(6) as ex:
        list(ex.map(bake, [(n, q) for n in names for q in qs], chunksize=4))
