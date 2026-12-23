"""產生言論廣場的成舍我銅像 data/statue.glb。需要 Blender 5.x。

用法（在專案資料夾）：
  blender -b --factory-startup --python tools/build-statue.py -- [--fast] [--out data/statue.glb] [--shots 資料夾]
  --fast 只看造型：格子放大、不減面、不烘貼圖、不輸出檔案。

依使用者提供的三張照片（2026-12-23）重建，比例以泥塑原稿那張為主，正面反推鏡頭位置後量出各部位座標。
姿勢：上身略轉向自己的右邊，右腳蹺在左腳上、腳尖甩向自己的左邊，右手拿筆，左手從下面托著攤開的書。
背面沒有照片，是推估。全高約 1.66 公尺，誤差約一成。

座標：公尺，x 向觀看者的右邊，y 向上，z 朝觀看者（和網站的 three.js 相同）。原點在底座底面。
"""
import sys, os, math
from concurrent.futures import ThreadPoolExecutor
import numpy as np
import bpy, openvdb
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
opt = lambda k, d: argv[argv.index(k) + 1] if k in argv else d
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.abspath(opt('--out', os.path.join(HERE, 'data', 'statue.glb')))
SHOTS = opt('--shots', '')
TRIS = int(opt('--tris', 14000))
FAST = 1.5 if '--fast' in argv else 1.     # 預覽：體積格子放大，快一倍以上
V = lambda *a: np.array(a, dtype=np.float32)

# ── 距離場工具 ──────────────────────────────────────────────


def smin(a, b, k):
    if np.isscalar(k) and k <= 0: return np.minimum(a, b)
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k * .25


smax = lambda a, b, k: -smin(-a, -b, k)


def rot(yaw=0, pitch=0, roll=0):
    """先 roll（z）再 pitch（x）再 yaw（y），單位是度"""
    y, p, r = (math.radians(t) for t in (yaw, pitch, roll))
    Y = np.array([[math.cos(y), 0, math.sin(y)], [0, 1, 0], [-math.sin(y), 0, math.cos(y)]])
    P = np.array([[1, 0, 0], [0, math.cos(p), -math.sin(p)], [0, math.sin(p), math.cos(p)]])
    R = np.array([[math.cos(r), -math.sin(r), 0], [math.sin(r), math.cos(r), 0], [0, 0, 1]])
    return (Y @ P @ R).astype(np.float32)


def noise(p, freq, seed):
    """平滑的格點雜訊，範圍約 -1～1"""
    q = p * freq + seed * 17.13
    i = np.floor(q).astype(np.int64)
    f = q - i
    f = f * f * (3 - 2 * f)
    out = np.zeros(len(p), np.float32)
    for c in range(8):
        o = np.array([c & 1, c >> 1 & 1, c >> 2 & 1])
        n = i + o
        h = (n[:, 0] * 374761393 + n[:, 1] * 668265263 + n[:, 2] * 2147483647 + seed * 1274126177) & 0xffffffff
        h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff
        w = np.prod(np.where(o, f, 1 - f), axis=1)
        out += w * ((h & 0xffff) / 32767.5 - 1)
    return out


class Field:
    def __init__(self, lo, hi, vox):
        self.lo, self.vox = np.array(lo, np.float32), vox * (FAST if vox > .003 else 1)
        self.n = np.ceil((np.array(hi) - self.lo) / vox).astype(int) + 1
        self.f = np.full(self.n, .2, np.float32)
        self.R, self.c = None, V(0, 0, 0)      # 局部座標的轉向和中心

    def region(self, lo, hi):
        a = np.clip(np.floor((np.array(lo) - self.lo) / self.vox).astype(int), 0, self.n)
        b = np.clip(np.ceil((np.array(hi) - self.lo) / self.vox).astype(int) + 1, 0, self.n)
        s = tuple(slice(i, j) for i, j in zip(a, b))
        g = [self.lo[i] + self.vox * np.arange(a[i], b[i], dtype=np.float32) for i in range(3)]
        return s, np.meshgrid(*g, indexing='ij', sparse=True)

    def op(self, fn, lo, hi, k=.0, mode='add'):
        m = k + .02
        s, (x, y, z) = self.region(np.array(lo) - m, np.array(hi) + m)
        if 0 in self.f[s].shape: return
        d = fn(x, y, z).astype(np.float32)
        if d.shape != self.f[s].shape: d = np.broadcast_to(d, self.f[s].shape)
        self.f[s] = smin(self.f[s], d, k) if mode == 'add' else smax(self.f[s], -d, k)

    def W(self, p):
        return V(*p) if self.R is None else self.R @ (V(*p) - self.c) + self.c

    def L(self, x, y, z):
        if self.R is None: return x, y, z
        q = [x - self.c[0], y - self.c[1], z - self.c[2]]
        return tuple(self.R[0, i] * q[0] + self.R[1, i] * q[1] + self.R[2, i] * q[2] + self.c[i] for i in range(3))

    # 基本形
    def ell(self, c, r, R=None, k=.02, mode='add'):
        c, r = self.W(c), V(*r)
        if self.R is not None: R = self.R if R is None else self.R @ R
        m = float(max(r))

        def fn(x, y, z):
            q = [x - c[0], y - c[1], z - c[2]]
            if R is not None: q = [R[0, i] * q[0] + R[1, i] * q[1] + R[2, i] * q[2] for i in range(3)]
            a = np.sqrt(sum((q[i] / r[i]) ** 2 for i in range(3)))
            b = np.sqrt(sum((q[i] / r[i] ** 2) ** 2 for i in range(3)))
            return a * (a - 1) / np.maximum(b, 1e-6)
        self.op(fn, c - m, c + m, k, mode)

    def cone(self, a, b, ra, rb, k=.02, mode='add', flat=None):
        """兩端半徑不同的圓柱；flat=(方向, 倍率) 沿那個方向壓扁或加寬"""
        a, b = self.W(a), self.W(b)
        d = b - a
        L = float(d @ d)

        def fn(x, y, z):
            p = [x - a[0], y - a[1], z - a[2]]
            t = np.clip((p[0] * d[0] + p[1] * d[1] + p[2] * d[2]) / L, 0, 1)
            q = [p[i] - t * d[i] for i in range(3)]
            if flat is not None:
                n = V(*flat[0]); n = n / np.linalg.norm(n)
                u = q[0] * n[0] + q[1] * n[1] + q[2] * n[2]
                q = [q[i] + u * n[i] * (1 / flat[1] - 1) for i in range(3)]
            return np.sqrt(q[0] ** 2 + q[1] ** 2 + q[2] ** 2) - (ra + (rb - ra) * t)
        m = max(ra, rb) * (max(1, flat[1]) if flat else 1)
        self.op(fn, np.minimum(a, b) - m, np.maximum(a, b) + m, k, mode)

    def tube(self, pts, r, k=.01, mode='add'):
        r = r if hasattr(r, '__len__') else [r] * len(pts)
        for i in range(1, len(pts)): self.cone(pts[i - 1], pts[i], r[i - 1], r[i], k, mode)

    def crease(self, pts, r, depth, k=.012):
        """沿曲線壓出一道凹痕，最深不超過 depth，才不會挖穿"""
        w = [self.W(q) for q in pts]
        lo, hi = np.min(w, 0) - .05, np.max(w, 0) + .05
        s, _ = self.region(lo, hi)
        old = self.f[s].copy()
        self.tube(pts, r, k, 'cut')
        self.f[s] = -smin(-self.f[s], -(old + depth), 0) if depth <= 0 else np.minimum(self.f[s], old + depth)

    def on(self, x, y, out=0.):
        """從正面看 (x, y) 處的表面點，out 是往外凸多少"""
        i, j = (int(round((t - self.lo[k]) / self.vox)) for k, t in ((0, x), (1, y)))
        z = np.nonzero(self.f[i, j] < 0)[0][-1]
        return (x, y, float(self.lo[2] + self.vox * (z + self.f[i, j, z] / (self.f[i, j, z] - self.f[i, j, min(z + 1, self.n[2] - 1)] + 1e-9)) + out))

    def box(self, c, h, R=None, e=.005, k=.005, mode='add'):
        c, h = V(*c), V(*h)
        m = float(np.linalg.norm(h)) + e

        def fn(x, y, z):
            q = [x - c[0], y - c[1], z - c[2]]
            if R is not None: q = [R[0, i] * q[0] + R[1, i] * q[1] + R[2, i] * q[2] for i in range(3)]
            q = [np.abs(q[i]) - h[i] + e for i in range(3)]
            return np.sqrt(sum(np.maximum(t, 0) ** 2 for t in q)) + np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0) - e
        self.op(fn, c - m, c + m, k, mode)

    def emboss(self, base, poly, t, e=.002, mode='add', k=.003):
        """把 base 的正面在（局部的）xy 多邊形範圍內加厚或挖深 t 公尺：翻領、領帶用"""
        P = [V(*p) for p in poly]
        lo, hi = np.min(P, 0) - .02, np.max(P, 0) + .02
        C = [self.W((x, y, z)) for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (-.04, .22)]
        s, g = self.region(np.min(C, 0), np.max(C, 0))
        x, y, z = self.L(*g)
        x, y, z = np.broadcast_arrays(x, y, z)
        d2 = np.full(x.shape, 9., np.float32)
        sg = np.ones_like(d2)
        for i, a in enumerate(P):
            b = P[i - 1]
            ex, ey = b - a
            wx, wy = x - a[0], y - a[1]
            h = np.clip((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1)
            d2 = np.minimum(d2, (wx - ex * h) ** 2 + (wy - ey * h) ** 2)
            c1, c2, c3 = y >= a[1], y < b[1], ex * wy > ey * wx
            sg = np.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -sg, sg)
        g = np.maximum(sg * np.sqrt(d2), -.03 - z)
        if mode == 'add': self.f[s] = smin(self.f[s], smax(base[s] - t, g, e), k)
        else: self.f[s] = smax(self.f[s], -smax(-(base[s] + t), g, e), k)

    def rough(self, fn, band=.03):
        """只在表面附近加起伏"""
        m = np.abs(self.f) < band
        i = np.argwhere(m)
        self.f[m] += fn(self.lo + i.astype(np.float32) * self.vox)

    def sample(self, p):
        q = (p - self.lo) / self.vox
        q = np.clip(q, 0, self.n - 1.001)
        i = q.astype(int)
        f = q - i
        out = 0
        for c in range(8):
            o = np.array([c & 1, c >> 1 & 1, c >> 2 & 1])
            n = i + o
            out = out + np.prod(np.where(o, f, 1 - f), axis=1) * self.f[n[:, 0], n[:, 1], n[:, 2]]
        return out

    def mesh(self):
        g = openvdb.FloatGrid(.2)
        g.copyFromArray(np.clip(self.f, -.2, .2).astype(np.float32))
        p, q = g.convertToQuads(isovalue=0)
        return p * self.vox + self.lo, q


# ── 頭：先在自己的座標裡雕（臉朝 +z，原點約在兩耳中間），再轉到身體上 ──
S = [1, -1]


def head():
    F = Field((-.13, -.21, -.16), (.13, .16, .16), .0016)
    # 頭型：方而飽滿，額頭寬、下顎幾乎和顴骨同寬
    F.ell((0, .036, -.020), (.0850, .096, .106), k=.0)
    for s in S:
        F.ell((s * .030, .066, -.005), (.050, .058, .088), k=.03)
        F.ell((s * .036, -.022, .018), (.050, .066, .070), k=.03)
        F.ell((s * .032, -.080, .026), (.036, .039, .056), k=.025)
        F.ell((s * .046, -.018, .055), (.030, .027, .029), k=.025)      # 臉頰
        F.ell((s * .038, -.070, .044), (.026, .030, .032), k=.025)       # 腮
    F.ell((0, .044, .036), (.064, .058, .053), k=.03)
    F.ell((0, -.040, .030), (.060, .080, .070), k=.03)
    F.ell((0, -.102, .064), (.038, .0215, .025), k=.022)                 # 寬下巴
    F.cone((0, -.05, -.030), (0, -.21, -.055), .056, .064, k=.016)
    F.ell((0, -.066, .076), (.042, .030, .023), k=.024)                 # 嘴周圍
    F.tube([(-.052, .026, .077), (-.024, .030, .0905), (0, .028, .0930), (.024, .030, .0905), (.052, .026, .077)], [.009, .010, .010, .010, .009], k=.024)
    for s in S:
        F.ell((s * .0320, .003, .1075), (.0215, .0115, .0125), k=.014, mode='cut')  # 眼窩
        F.ell((s * .0315, .0015, .0835), (.0180, .0110, .0130), k=.002)
        F.tube([(s * .0140, -.0005, .0895), (s * .022, .0082, .0968), (s * .033, .0098, .0962), (s * .0495, .0015, .0845)], [.0016, .0026, .0028, .0018], k=.0022)  # 上眼皮
        F.tube([(s * .0150, -.0025, .0895), (s * .025, -.0072, .0952), (s * .037, -.0066, .0930), (s * .0490, -.0005, .0840)], [.0014, .0018, .0018, .0014], k=.003)
        F.tube([(s * .012, .0300, .0955), (s * .029, .0365, .0930), (s * .055, .0265, .0765)], [.0036, .0044, .0030], k=.008)   # 眉
    # 鼻：短、寬、鼻頭圓
    F.tube([(0, .016, .0905), (0, -.010, .0960), (0, -.0285, .1025)], [.0095, .0115, .0158], k=.009)
    for s in S:
        F.ell((s * .0180, -.0330, .0945), (.0110, .0095, .0120), k=.005)
        F.ell((s * .0085, -.0430, .1020), (.0044, .0028, .0050), k=.003, mode='cut')
    # 嘴：閉著、嘴角上揚。先貼著臉皮放上下唇，再壓出唇縫
    lip = lambda pts, d: [F.on(x, y, d) for x, y in pts]
    up, dn = lip([(-.032, -.0655), (-.018, -.0665), (-.006, -.0650), (0, -.0662), (.006, -.0650), (.018, -.0665), (.032, -.0655)], -.0006), lip([(-.028, -.0725), (-.014, -.0785), (0, -.0800), (.014, -.0785), (.028, -.0725)], -.0010)
    F.tube(up, [.0014, .0030, .0036, .0032, .0036, .0030, .0014], k=.006)
    F.tube(dn, [.0018, .0050, .0062, .0050, .0018], k=.007)
    F.crease(lip([(-.0400, -.0662), (-.034, -.0692), (-.024, -.0712), (-.012, -.0720), (-.004, -.0712), (0, -.0718), (.004, -.0712), (.012, -.0720), (.024, -.0712), (.034, -.0692), (.0400, -.0662)], 0), [.0014, .0020, .0022, .0022, .0022, .0022, .0022, .0022, .0022, .0020, .0014], .0026, k=.0020)
    F.crease(lip([(-.016, -.0890), (0, -.0905), (.016, -.0890)], .002), .005, .0016, k=.014)
    for s in S:
        F.crease(lip([(s * .0225, -.034), (s * .034, -.044), (s * .0455, -.060)], .001), [.0026, .0032, .0014], .0014, k=.012)      # 淺淺的法令紋
        F.crease(lip([(s * .020, -.0150), (s * .032, -.0195), (s * .045, -.0140)], .001), .0020, .0009, k=.007)                     # 眼袋
    # 耳：大而貼
    for s in S:
        R = rot(yaw=-s * 24, roll=-s * 6, pitch=-10)
        F.ell((s * .0860, -.014, -.016), (.0100, .0385, .0225), R, k=.007)
        F.ell((s * .0960, -.010, -.013), (.0070, .0235, .0125), R, k=.004, mode='cut')
        F.ell((s * .0840, -.045, -.004), (.0095, .0125, .0110), R, k=.007)
        F.tube([(s * .0875, -.022, -.002), (s * .0935, -.002, -.012), (s * .0935, .010, -.016)], .0032, k=.004)
    # 短髮：兩側和後腦有厚度，鬢角前緣清楚；頂上貼著頭皮往後梳
    m = np.abs(F.f) < .02
    p = F.lo + np.argwhere(m).astype(np.float32) * F.vox
    x, y, z = p.T
    line = .046 - .55 * np.clip(y - .045, -.03, .05)          # 鬢角的前緣
    side = np.minimum((line - z) / .018, (y + .050 + .30 * np.clip(z, -.1, .04)) / .010)
    ear = np.hypot((y + .014) / .044, (z + .013) / .028) - 1
    side = np.clip(np.minimum(side, ear * 3 + (np.abs(x) < .06) * 9), 0, 1) * np.clip((.118 - y) / .05, .12, 1)
    comb = np.sin((y * .85 + z * .45) * 400 + noise(p, 45, 3) * 2.4)
    F.f[m] -= side * (.0024 + .0004 * comb)
    F.rough(lambda q: .0008 * noise(q, 90, 5) + .0011 * noise(q, 38, 6), .012)
    return F


BOX = (-.40, .13, -.36), (.40, 1.46, .80), .0034
TWIST = rot(yaw=-13), V(0, 0, -.05)        # 上身轉向自己的右邊


def body():
    """上身和西裝。這裡的座標是上身自己的方向，領帶在 x=0"""
    F = Field(*BOX)
    F.R, F.c = TWIST
    ys = [.60, .70, .82, .95, 1.08, 1.18, 1.26, 1.33, 1.40]
    rx = [.262, .252, .240, .232, .230, .226, .206, .150, .086]
    rz = [.200, .190, .176, .164, .158, .150, .130, .102, .078]

    def torso(x, y, z):
        x, y, z = F.L(x, y, z)
        a, c = np.interp(y, ys, rx), np.interp(y, ys, rz)
        zc = -.060 + .020 * np.clip((y - .8) / .5, 0, 1)
        n = 2.35                                                       # 略方的截面，西裝才挺
        q = (np.abs(x / a) ** n + np.abs((z - zc) / c) ** n) ** (1 / n)
        return np.maximum(np.maximum((q - 1) * np.minimum(a, c), y - 1.395), .61 - y)
    F.op(torso, (-.30, .60, -.30), (.30, 1.42, .20))
    for s in S:
        F.cone((s * .07, 1.352, -.050), (s * .196, 1.270, -.050), .052, .062, k=.045)      # 墊肩
    base = F.f.copy()

    # 襯衫開口（V 字），收在第一顆扣子 y=1.02
    F.emboss(base, [(-.052, 1.352), (.052, 1.352), (.060, 1.27), (.034, 1.13), (.004, 1.015), (-.004, 1.015), (-.034, 1.13), (-.060, 1.27)], .016, mode='cut', k=.005)
    # 領帶
    F.emboss(base, [(-.022, 1.372), (.022, 1.372), (.019, 1.336), (.0125, 1.292), (-.0125, 1.292), (-.019, 1.336)], .001, k=.004)
    F.emboss(base, [(-.010, 1.298), (.010, 1.298), (.022, 1.16), (.021, 1.04), (.004, 1.01), (-.012, 1.02), (-.020, 1.16)], -.006, k=.004)
    F.crease([(.002, 1.285, .125), (-.004, 1.20, .135), (.004, 1.12, .135)], .004, .004, k=.008)
    # 襯衫領：尖角往外撇
    for s in S:
        F.emboss(base, [(s * .010, 1.345), (s * .036, 1.392), (s * .070, 1.385), (s * .058, 1.325), (s * .046, 1.268), (s * .026, 1.300)], .004, k=.0025, e=.0025)
        # 翻領：上片（領子）和下片之間有缺角
        F.emboss(base, [(s * .058, 1.400), (s * .088, 1.405), (s * .112, 1.345), (s * .142, 1.292), (s * .110, 1.268), (s * .070, 1.290), (s * .062, 1.335)], .0125, k=.003, e=.0035)
        F.emboss(base, [(s * .064, 1.300), (s * .106, 1.262), (s * .158, 1.262), (s * .132, 1.180), (s * .064, 1.075), (s * .010, 1.005), (s * .004, 1.020), (s * .038, 1.130), (s * .064, 1.255)], .0110, k=.003, e=.0035)
    # 頸後的領圈
    ring = lambda a, x, z, y, dy: (x * math.sin(a), y - dy * (1 + math.cos(a)) / 2, -.052 + z * math.cos(a))
    F.tube([ring(a, .0800, .0800, 1.420, .050) for a in np.linspace(.42, 2 * math.pi - .42, 24)], .0100, k=.010)
    F.tube([ring(a, .0800, .0800, 1.402, .050) for a in np.linspace(.42, 2 * math.pi - .42, 24)], .0100, k=.012)
    F.tube([ring(a, .0960, .0930, 1.400, .040) for a in np.linspace(.80, 2 * math.pi - .80, 22)], .0140, k=.014)
    # 扣子以下的衣襟往兩邊分開，扣子周圍的放射狀皺褶
    F.ell((.002, 1.005, .118), (.012, .012, .008), k=.004)
    F.crease([(.004, .985, .125), (.020, .90, .130), (.055, .80, .140)], [.006, .010, .014], .010, k=.014)
    for a, b, c in (((-.020, 1.000, .125), (-.085, 1.030, .115), (-.150, 1.090, .085)), ((-.022, .985, .125), (-.090, .985, .118), (-.165, 1.000, .085)), ((-.018, .970, .128), (-.080, .935, .128), (-.160, .920, .105)),
                    ((.022, 1.000, .125), (.075, 1.050, .118), (.115, 1.130, .105)), ((.024, .985, .125), (.090, .990, .118), (.160, 1.030, .085)), ((-.012, .955, .128), (-.055, .880, .135), (-.120, .820, .130)), ((.10, 1.22, .10), (.105, 1.12, .112), (.090, 1.05, .118))):
        F.crease([a, b, c], [.004, .008, .004], .0075, k=.020)
    # 胸前口袋和插著的筆
    F.emboss(base, [(.080, 1.196), (.146, 1.206), (.145, 1.219), (.079, 1.209)], .005, k=.003)
    F.tube([(.112, 1.205, .100), (.110, 1.246, .096)], .0050, k=.003)
    return F


def skirt(F):
    """西裝下襬：自己的右側（觀看者左邊）整片垂到石座上，帶幾道長皺褶"""
    F.ell((-.158, .718, .040), (.140, .120, .195), rot(roll=10, yaw=10), k=.05)
    F.ell((-.235, .650, .040), (.075, .030, .140), rot(roll=14, yaw=8), k=.03)
    F.ell((.150, .705, -.040), (.120, .100, .190), k=.05)
    F.ell((.225, .645, -.030), (.070, .026, .150), rot(roll=-10), k=.03)
    F.tube([(-.292, .640, .060), (-.245, .690, .150), (-.212, .770, .185), (-.205, .850, .165)], [.010, .011, .010, .007], k=.012)   # 下襬的邊
    for a, b, c in (((-.250, .860, .060), (-.255, .760, .110), (-.285, .670, .110)), ((-.170, .850, .175), (-.175, .760, .215), (-.200, .670, .205)), ((-.105, .850, .215), (-.110, .770, .245), (-.140, .690, .245)),
                    ((-.225, .905, -.010), (-.262, .800, .000), (-.292, .690, .000)), ((.235, .880, .010), (.255, .780, .030), (.270, .680, .050))):
        F.crease([a, b, c], [.006, .012, .010], .012, k=.026)


def shoe(F, heel, toe, up, w=1.):
    """heel、toe 是鞋底中線的兩端"""
    a, b, u = V(*heel), V(*toe), V(*up)
    L = float(np.linalg.norm(b - a)); f = (b - a) / L
    u = u - f * (u @ f); u /= np.linalg.norm(u); s = np.cross(u, f)
    R = np.stack([s, u, f], 1)
    P = lambda x, y, t: a + R @ V(x * w, y, t * L)
    F.ell(P(0, .046, .14), (.037 * w, .054, .046), R, k=.0)
    F.cone(P(0, .080, .20), P(0, .042, .62), .041 * w, .038 * w, k=.02)
    F.ell(P(0, .034, .72), (.0450 * w, .040, .080), R, k=.02)
    F.ell(P(0, .028, .88), (.0390 * w, .031, .038), R, k=.018)
    F.cone(P(0, .005, .06), P(0, .005, .84), .033 * w, .038 * w, k=.004, flat=(u, .24))
    F.crease([P(-.044, .040, .56), P(0, .086, .60), P(.044, .040, .56)], .004, .0030, k=.008)
    F.crease([P(-.044, .034, .66), P(0, .076, .69), P(.044, .034, .66)], .003, .0022, k=.008)
    F.tube([P(-.036, .050, .36), P(0, .088, .44), P(.036, .050, .36)], .0034, k=.005)


def limbs():
    F = Field(*BOX)
    # ── 踩地的左腳：小腿直立
    lk, lh = (-.071, .752, .395), (-.080, .352, .412)
    F.cone((.105, .735, .00), lk, .100, .070, k=.03)
    F.cone(lk, (-.078, .42, .410), .074, .066, k=.07)
    F.cone((-.078, .47, .409), lh, .064, .064, k=.02)
    F.box((-.074, .565, .455), (.028, .215, .014), rot(roll=1), e=.010, k=.030)            # 熨平的正面
    F.tube([(-.098, .800, .452), (-.104, .60, .468), (-.108, .352, .470)], [.007, .008, .008], k=.010)
    F.tube([(-.050, .800, .458), (-.050, .60, .470), (-.052, .352, .474)], [.006, .007, .007], k=.012)
    F.cone((-.080, .356, .412), (-.080, .325, .412), .055, .057, k=.004, mode='cut')       # 褲管口
    # ── 蹺起的右腳：越過左膝，往觀看者的右下方伸
    rk, rh = (.018, .868, .400), (.140, .600, .520)
    F.cone((-.110, .745, .00), rk, .102, .080, k=.02)
    F.cone(rk, (.110, .665, .490), .082, .077, k=.05)
    F.cone((.095, .700, .475), rh, .077, .073, k=.02)
    F.cone((.105, .660, .455), (.140, .505, .462), .058, .044, k=.03)                      # 後側垂到鞋跟
    F.tube([(.030, .945, .430), (.078, .830, .522), (.130, .700, .572), (.165, .612, .588)], [.010, .011, .010, .009], k=.030)   # 褲線
    F.tube([(-.030, .915, .440), (.020, .800, .520), (.075, .660, .560)], [.010, .010, .008], k=.026)
    F.cone((.141, .598, .520), (.160, .560, .537), .060, .064, k=.004, mode='cut')
    F.tube([(-.10, .855, .10), (-.05, .925, .24), (.000, .950, .37)], .010, k=.03)
    for a, b, c in (((-.010, .705, .455), (-.030, .640, .475), (-.030, .575, .478)), ((-.015, .560, .470), (-.032, .505, .480), (-.028, .450, .478)), ((-.140, .46, .43), (-.118, .43, .465), (-.090, .425, .478)),
                    ((-.040, .850, .455), (-.010, .800, .500), (.010, .740, .510)), ((.030, .800, .535), (.050, .730, .550), (.080, .680, .560)), ((.100, .760, .530), (.125, .700, .555), (.140, .650, .575)), ((.060, .880, .440), (.100, .815, .470), (.130, .750, .500))):
        F.crease([a, b, c], [.004, .008, .004], .0045, k=.022)
    # ── 鞋襪
    F.cone((-.078, .39, .412), (-.076, .275, .420), .042, .040, k=.004)
    shoe(F, (-.090, .203, .385), (.012, .203, .640), (0, 1, 0), 1.06)
    F.cone((.132, .600, .510), (.158, .520, .520), .042, .040, k=.004)
    shoe(F, (.128, .432, .468), (.290, .470, .700), (-.10, 1, .16), 1.06)

    # ── 右手臂
    F.cone((-.206, 1.262, -.030), (-.262, .990, .020), .067, .064, k=.02)
    F.cone((-.262, .986, .020), (-.176, 1.062, .222), .064, .056, k=.03)
    F.cone((-.196, 1.040, .180), (-.166, 1.066, .246), .056, .062, k=.015, flat=((0, 1, 0), 1.12))
    F.cone((-.164, 1.068, .250), (-.154, 1.077, .272), .050, .054, k=.004, mode='cut', flat=((0, 1, 0), 1.12))
    F.cone((-.170, 1.064, .235), (-.144, 1.100, .285), .038, .036, k=.004)
    # ── 左手臂：手肘在外，寬大的袖口朝內
    F.cone((.206, 1.262, -.055), (.248, 1.030, .000), .067, .064, k=.02)
    F.cone((.248, 1.022, .000), (.150, .965, .205), .066, .064, k=.03)
    F.cone((.195, .985, .120), (.120, .945, .245), .062, .080, k=.02, flat=((0, 1, 0), 1.12))
    F.cone((.118, .944, .249), (.092, .930, .292), .066, .074, k=.004, mode='cut', flat=((0, 1, 0), 1.12))
    F.cone((.150, .970, .200), (.092, .972, .310), .038, .034, k=.004)
    # 袖子皺褶：肘部幾道大的，前臂外側一排平行的短刀痕
    for f in (((-.200, 1.02, .100), (-.250, 1.050, .085), (-.312, 1.045, .030)), ((-.205, .955, .090), (-.262, .945, .075), (-.315, .965, .020)), ((-.225, 1.16, .040), (-.262, 1.14, .030), (-.312, 1.15, -.02)), ((-.215, 1.24, .035), (-.245, 1.20, .035), (-.285, 1.20, .000)),
              ((.185, 1.02, .100), (.240, 1.055, .080), (.300, 1.055, .020)), ((.195, 1.10, .060), (.245, 1.115, .055), (.300, 1.110, .000)), ((.205, 1.21, .030), (.240, 1.18, .030), (.285, 1.20, -.02)), ((.150, .990, .170), (.200, 1.020, .130), (.262, 1.020, .080)), ((.200, .930, .130), (.245, .950, .085), (.285, .975, .030))):
        F.crease(f, [.005, .010, .005], .010, k=.022)
        F.tube([(q[0], q[1] - .022, q[2]) for q in f], [.004, .009, .004], k=.022)
    for i in range(7):
        t = i / 6
        c = V(-.262, .986, .02) * (1 - t) + V(-.190, 1.045, .19) * t
        F.crease([c + V(-.052, .012, .030), c + V(-.030, -.040, .040), c + V(.012, -.062, .020)], .004, .0045, k=.008)

    # ── 右手：握拳狀，拇指和食指夾著筆，指節朝觀看者
    F.ell((-.140, 1.158, .322), (.030, .046, .038), rot(roll=-14, yaw=14), k=.012)
    F.cone((-.150, 1.100, .286), (-.142, 1.140, .306), .034, .035, k=.02)
    for i in range(4):
        c = V(-.146 + .006 * i, 1.212 - .0225 * i, .330 + .004 * i)
        r = [.0135, .0138, .0134, .0120][i]
        F.tube([c, c + V(.012, .004, .044), c + V(.050, -.004, .046), c + V(.062, -.010, .016)], [r * 1.12, r * 1.08, r, r * .9], k=.0025)
    F.tube([(-.128, 1.176, .305), (-.106, 1.214, .322), (-.078, 1.214, .352)], [.018, .0150, .0125], k=.006)
    # ── 左手：四指從下面扣住書，拇指壓在上面
    F.ell((.094, .972, .330), (.034, .042, .034), rot(yaw=-20), k=.012)
    for i in range(4):
        c = V(.102 - .004 * i, .992 - .0215 * i, .350)
        r = [.0130, .0132, .0126, .0112][i]
        F.tube([c, c + V(-.026, .004, .040), c + V(-.060, .006, .040), c + V(-.074, .008, .016)], [r * 1.1, r * 1.06, r, r * .9], k=.0025)
    F.tube([(.112, 1.000, .310), (.122, 1.050, .330), (.104, 1.086, .352)], [.017, .0145, .012], k=.006)
    return F


def book():
    """攤開的書：左半疊在腿上往下垂，右半一張往上翻、末端捲起。沿曲線掃出有厚度的薄板"""
    key = [(-.205, .872, .318), (-.150, .905, .350), (-.095, .932, .376), (-.045, .950, .392), (-.010, .960, .400), (-.004, .968, .400), (.030, 1.004, .396), (.066, 1.036, .388), (.104, 1.058, .378), (.140, 1.076, .368), (.164, 1.090, .360)]
    n1 = len(key)
    key += [(.170 + .018 * math.sin(t) + .003 * t, 1.109 - .018 * math.cos(t), .358) for t in np.linspace(.35, 4.3, 9)]
    tk = [.012, .015, .017, .018, .018, .0085, .0085, .008, .0075, .007, .006] + [.004] * 9
    wk = [.150, .190, .214, .226, .230, .222, .224, .222, .218, .212, .206] + [.200] * 9
    # 書背以左、以右各自平滑，中間留一個落差
    ts = np.concatenate([np.linspace(0, 4, 13), np.linspace(5, n1 - 1, 17), np.arange(n1, len(key))])
    key = np.array(key); sm = lambda a: np.interp(ts, np.arange(len(key)), a)
    c = np.stack([sm(key[:, k]) for k in range(3)], 1); th, wd = sm(tk), sm(wk)
    for a, b in ((0, 13), (13, 30)):
        for _ in range(3): c[a + 1:b - 1] = (c[a:b - 2] + 2 * c[a + 1:b - 1] + c[a + 2:b]) / 4
    n, n0 = len(c), 30
    d = np.gradient(c[:, :2], axis=0); d /= np.linalg.norm(d, axis=1)[:, None]
    nr = np.stack([-d[:, 1], d[:, 0]], 1)
    M = 13
    v, f = [], []
    for side in (1, -1):
        for i in range(n):
            for j in range(M):
                u = j / (M - 1) - .5
                wave = (.009 * math.sin(i * .42 + 4 * u) * (i > 14) - .012 * (2 * u) ** 2) * (i < n0)
                q = c[i, :2] + nr[i] * (th[i] * side + wave)
                v.append((q[0] + .010 * u, q[1] + .030 * u, c[i, 2] + wd[i] * u * (1 + .015 * math.sin(i * .8))))
    at = lambda s, i, j: (0 if s > 0 else n * M) + i * M + j
    for i in range(n - 1):
        for j in range(M - 1):
            f.append((at(1, i, j), at(1, i, j + 1), at(1, i + 1, j + 1), at(1, i + 1, j)))
            f.append((at(-1, i, j), at(-1, i + 1, j), at(-1, i + 1, j + 1), at(-1, i, j + 1)))
        f.append((at(1, i, M - 1), at(-1, i, M - 1), at(-1, i + 1, M - 1), at(1, i + 1, M - 1)))
        f.append((at(1, i, 0), at(1, i + 1, 0), at(-1, i + 1, 0), at(-1, i, 0)))
    for j in range(M - 1):
        f.append((at(1, 0, j), at(-1, 0, j), at(-1, 0, j + 1), at(1, 0, j + 1)))
        f.append((at(1, n - 1, j), at(1, n - 1, j + 1), at(-1, n - 1, j + 1), at(-1, n - 1, j)))
    return np.array(v, np.float32), np.array(f)


def rock():
    """岩石座：正面是直立的岩壁，左端懸空像鐵砧，右端有一小塊凸出；腳下是一塊前緣圓弧的厚石"""
    F = Field((-1.08, -.03, -.42), (.46, .74, .72), .0060)
    F.box((-.180, .380, -.030), (.420, .250, .290), e=.045)
    F.box((-.310, .565, -.040), (.665, .064, .275), rot(roll=.8), e=.045, k=.05)
    F.ell((-.66, .47, -.03), (.20, .12, .24), rot(roll=-28), k=.08)                         # 懸空部分的下緣斜斜收進來
    F.ell((.295, .560, .04), (.075, .070, .190), k=.03)
    F.op(lambda x, y, z: np.maximum(((np.abs(x + .165) / .455) ** 3.2 + (np.maximum(z - .02, 0) / .585 + np.maximum(-z - .1, 0) / .22) ** 3.2) ** (1 / 3.2) * .45 - .45, np.abs(y - .085 + .05 * (x + .1) * 0) - .108), (-.66, -.02, -.34), (.32, .20, .64), k=.03)
    F.box((-.175, .095, -.03), (.450, .105, .300), e=.04, k=.03)

    def fn(p):
        top = np.clip((.600 - p[:, 1]) / .03, .10, 1)
        ledge = np.where((p[:, 1] > .165) & (p[:, 1] < .235) & (p[:, 2] > .27), .45, 1)
        q = p * V(1, 1.9, 1)
        # 一片片剝落的岩面：把起伏切成幾層，邊緣才利
        h = noise(q, 6.5, 11) + .5 * noise(q, 14, 12)
        st = np.round(h * 2.2) / 2.2
        plate = st + (h - st) * .35
        return -top * ledge * (.0170 * plate + .0050 * noise(q * V(.6, 2.2, 1), 26, 13)) + .0012 * noise(p, 60, 14)
    F.rough(fn, .05)
    F.op(lambda x, y, z: y + 0 * x + 0 * z, (-1.08, -.03, -.42), (.46, .012, .72), 0, 'cut')
    return F


# ── 轉成 Blender 網格 ───────────────────────────────────────


def obj(name, p, q):
    m = bpy.data.meshes.new(name)
    m.vertices.add(len(p)); m.vertices.foreach_set('co', np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1).ravel())
    k = q.shape[1]
    m.loops.add(len(q) * k); m.loops.foreach_set('vertex_index', q.ravel().astype(np.int32))
    m.polygons.add(len(q)); m.polygons.foreach_set('loop_start', np.arange(0, len(q) * k, k, dtype=np.int32))
    m.update(calc_edges=True); m.validate()
    m.polygons.foreach_set('use_smooth', np.ones(len(q), bool))
    o = bpy.data.objects.new(name, m)
    bpy.context.collection.objects.link(o)
    return o


def biggest(p, q):
    """只留最大的一塊，去掉體積裡面的小碎片"""
    par = np.arange(len(p))
    e = np.concatenate([q[:, [0, 1]], q[:, [1, 2]], q[:, [2, 3]]])
    while True:
        a, b = par[e[:, 0]], par[e[:, 1]]
        lo = np.minimum(a, b)
        old = par.copy()
        np.minimum.at(par, a, lo); np.minimum.at(par, b, lo)
        par = par[par]
        if (par == old).all(): break
    root = np.bincount(par, minlength=len(p)).argmax()
    keep = par == root
    idx = np.cumsum(keep) - 1
    return p[keep], idx[q[keep[q].all(1)]]


def apply(o):
    dg = bpy.context.evaluated_depsgraph_get()
    m = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    o.modifiers.clear(); old = o.data; o.data = m; bpy.data.meshes.remove(old)


get = lambda m, a, n=3: (lambda b: (getattr(m, 'vertices').foreach_get(a, b), b.reshape(-1, n))[1])(np.empty(len(m.vertices) * n, np.float32))
srgb = lambda h: np.array([((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 for i in (1, 3, 5)], np.float32)


def patina(o, fields, tone=1., seed=0):
    """銅鏽色：凸處磨亮、凹處積深色，加上藍綠色的水痕"""
    m = o.data
    p, n = get(m, 'co'), get(m, 'normal')
    p, n = np.stack([p[:, 0], p[:, 2], -p[:, 1]], 1), np.stack([n[:, 0], n[:, 2], -n[:, 1]], 1)
    occ = np.zeros(len(p), np.float32)
    for h, w in ((.008, 1.), (.02, .8), (.045, .6), (.09, .5)):
        q = p + n * h
        d = np.min([np.where(((q > F.lo) & (q < F.lo + F.vox * (F.n - 1))).all(1), F.sample(q), .2) for F in fields], 0)
        occ += w * np.clip((h - d) / h, 0, 1.4)
    occ = np.clip(occ / 2.2, 0, 1)
    up = np.clip(n[:, 1], 0, 1)
    a, b, c = noise(p, 9, 21 + seed), noise(p * V(1, .35, 1), 22, 22 + seed), noise(p, 55, 23 + seed)
    base = srgb('#747b6f')[None] * (1 + .10 * a + .08 * c)[:, None]
    mix = lambda A, h, t: A + (srgb(h)[None] - A) * np.clip(t, 0, 1)[:, None]
    base = mix(base, '#adb0a0', .50 * up + .25 * c)
    base = mix(base, '#55807a', np.clip(b * .9 - .30 + occ * .9, 0, .55))
    base = mix(base, '#6b5b45', np.clip(-a * 1.3 - .45, 0, .5))
    base = mix(base, '#1b211d', occ * 1.45 - .10)
    base = np.clip(base * tone, 0, 1)
    at = m.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    at.data.foreach_set('color', np.concatenate([base, np.ones((len(p), 1), np.float32)], 1).ravel())
    m.color_attributes.active_color = at


def make(name, F, clean=True, tone=1., seed=0, xf=None, fields=()):
    p, q = F.mesh()
    if clean: p, q = biggest(p, q)
    if xf: p = xf(p)
    o = obj(name, p, q)
    patina(o, fields, tone, seed)
    return o


def wire(name, pts, r, seg=5, closed=False, color='#565e58'):
    """眼鏡和筆：直接做成細管，不經過體積轉換"""
    P = [np.array(p, float) for p in pts]
    n = len(P)
    rr = r if hasattr(r, '__len__') else [r] * n
    v, f = [], []
    for i, c in enumerate(P):
        a, b = P[(i - 1) % n] if closed or i else P[0], P[(i + 1) % n] if closed or i < n - 1 else P[-1]
        d = (b - a) / np.linalg.norm(b - a)
        u = np.cross(d, [.13, .2, .97] if abs(d[2]) < .9 else [0, 1, 0]); u /= np.linalg.norm(u)
        w = np.cross(d, u)
        for j in range(seg):
            t = 2 * math.pi * j / seg
            v.append(c + rr[i] * (math.cos(t) * u + math.sin(t) * w))
    for i in range(n if closed else n - 1):
        for j in range(seg):
            a, b = i * seg + j, i * seg + (j + 1) % seg
            c, d = ((i + 1) % n) * seg + (j + 1) % seg, ((i + 1) % n) * seg + j
            f.append((a, b, c, d))
    o = obj(name, np.array(v, np.float32), np.array(f))
    at = o.data.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    at.data.foreach_set('color', np.tile(np.append(srgb(color), 1), len(v)).astype(np.float32))
    o.data.color_attributes.active_color = at
    return o


def sign():
    """木柵牆上的校徽和「世新大學」紅字。筆畫照照片描成立體的圓條，z 是牆面到字的距離"""
    glyph = {
        '世': [[(-1, -.05), (-.1, .14), (.95, .42)], [(-.55, .48), (-.50, -.2), (-.47, -.74), (.1, -.76), (.85, -.70)], [(-.16, .72), (-.10, .1), (.02, -.38), (.28, -.36), (.42, .3), (.55, .95)]],
        '新': [[(-.32, 1.05), (-.14, .84)], [(-.62, .50), (0, .74)], [(-.46, .36), (-.37, .16)], [(-.08, .52), (-.2, .2)], [(-.74, -.02), (.06, .28)], [(-.88, -.5), (-.04, -.13)], [(-.32, .1), (-.36, -.82)], [(-.40, -.26), (-.80, -.66)], [(-.24, -.36), (-.03, -.70)],
               [(.62, .95), (.20, .66), (.22, 0), (.04, -.66)], [(.27, .18), (.96, .38)], [(.60, .24), (.60, -.4), (.58, -1.1)]],
        '大': [[(-.95, .05), (-.2, .24), (.48, .52)], [(-.02, 1), (-.10, .3), (-.30, -.4), (-.86, -.95)], [(-.12, .02), (.32, -.55), (1.05, -.84)]],
        '學': [[(-.58, .80), (-.54, .22)], [(-.52, .66), (-.26, .74)], [(-.52, .42), (-.26, .48)], [(.16, .88), (.50, 1), (.56, .36)], [(.22, .62), (.50, .68)], [(-.14, .98), (.10, .70)], [(.12, 1.0), (-.16, .66)], [(-.14, .62), (.10, .36)], [(.12, .66), (-.16, .32)],
               [(-.92, -.36), (-.74, .04), (.1, .18), (.92, .30), (.66, .04)], [(-.22, -.08), (.28, 0), (-.06, -.36), (.16, -.72), (.02, -.96), (-.30, -.80)], [(-.44, -.58), (.58, -.34)]],
    }
    out = []

    def stroke(pts, r, seg=5):
        P = np.array(pts, float)
        d = np.linalg.norm(P[-1] - P[-2]) or 1
        a, b = P[0] - (P[1] - P[0]) / (np.linalg.norm(P[1] - P[0]) or 1) * r * .7, P[-1] + (P[-1] - P[-2]) / d * r * .7
        rr = np.interp(np.linspace(0, 1, len(P)), [0, .3, 1], [1.1, .92, .84]) * r
        out.append(wire('s', [a, *P, b], [r * .3, *rr, r * .25], seg, color='#a8232c'))
    for n, (ch, u) in enumerate(zip('世新大學', (-1.37, -.93, -.48, -.02))):
        for st in glyph[ch]: stroke([(u + x * .140, 2.13 + y * .140, SIGN_Z) for x, y in st], .0200 if ch != '學' else .0155)
    # 校徽：兩個交疊的橢圓環，一支筆斜穿過去
    Q = lambda x, y, z=0: (-1.99 + (x - 270) / 215 * .30, 2.09 + (300 - y) / 235 * .32, SIGN_Z + z)

    def smooth(pts, closed, n):
        p = np.array(pts, float); m = len(p); o = []
        for i in range(m if closed else m - 1):
            q = [p[(i + j) % m] if closed else p[min(max(i + j, 0), m - 1)] for j in (-1, 0, 1, 2)]
            for t in np.linspace(0, 1, n, endpoint=False):
                o.append(.5 * (2 * q[1] + (q[2] - q[0]) * t + (2 * q[0] - 5 * q[1] + 4 * q[2] - q[3]) * t * t + (3 * q[1] - q[0] - 3 * q[2] + q[3]) * t ** 3))
        return o if closed else o + [p[-1]]
    a = [(95, 285), (130, 175), (205, 100), (295, 75), (380, 115), (430, 205), (435, 305), (400, 400), (330, 485), (235, 535), (150, 500), (105, 400)]
    b = [(225, 100), (125, 78), (70, 130), (65, 215), (110, 305), (180, 395), (255, 470), (325, 520), (405, 528), (465, 490), (480, 420), (450, 350), (395, 315), (320, 325), (240, 400)]
    out.append(wire('ring', [Q(*q) for q in smooth(a, True, 2)], .0200, 5, True, '#a8232c'))
    stroke([Q(*q, .006) for q in smooth(b, False, 2)], .0190)
    stroke([Q(*q, .004) for q in smooth([(405, 300), (350, 280), (300, 300)], False, 2)], .012)
    d = np.array([510, 460]) / math.hypot(510, 460)            # 影像座標裡垂直於筆桿的方向
    for k in (-9, 9): stroke([Q(480 - 40 * (k > 0) + d[0] * k * .4, 45 + 40 * (k > 0) + d[1] * k * .4, .022), Q(255 + d[0] * k, 300 + d[1] * k, .024), Q(70 + d[0] * k, 505 + d[1] * k, .022)], .0095)
    stroke([Q(84, 486, .022), Q(50, 525, .022), Q(18, 560, .020)], .014)
    return out


SIGN_Z = -1.115
bpy.ops.wm.read_factory_settings(use_empty=True)
HR, HC, HS = rot(yaw=-27, pitch=1, roll=1.5), V(-.020, 1.524, .000), 1.10
place = lambda p: (np.asarray(p, np.float32) * HS) @ HR.T + HC

if '--head' in argv:
    H = head(); B = L = Field(*BOX[:2], .02); G = B
else:
    with ThreadPoolExecutor(4) as ex: H, B, L, G = (t.result() for t in [ex.submit(f) for f in (head, body, limbs, rock)])


class Moved:
    """頭部的體積換算到身體座標，算凹處深淺用"""
    lo, vox, n = V(-.2, 1.30, -.2), 1, np.array([1.4, 1.5, 1.4])
    sample = staticmethod(lambda q: H.sample(((q - HC) @ HR) / HS) * HS)


# 手臂在肩膀處和身體融成一片，其他地方保留交界
yy = (B.lo[1] + B.vox * np.arange(B.n[1], dtype=np.float32))[None, :, None]
B.R = None
if '--head' not in argv: skirt(B)
B.f = smin(B.f, L.f, np.clip((yy - 1.14) / .10, 0, 1) * .045 + .006)
soft = lambda q: np.where((q[:, 1] > 1.10) & (q[:, 2] > .30) | (q[:, 1] < .33) & (q[:, 2] > .30), .35, 1)
B.rough(lambda q: soft(q) * (.0026 * noise(q, 24, 31) + .0018 * noise(q * V(1, .6, 1), 58, 32) + .0030 * noise(q * V(1, .5, 1), 11, 33)))
fs = [Moved, B, G]
high = [make('head', H, xf=place, tone=1.04, fields=fs)] + ([] if '--head' in argv else [make('body', B, clean=False, fields=fs), make('rock', G, tone=.86, seed=5, fields=fs)])
bk = obj('book', *book())
bv = bk.modifiers.new('b', 'BEVEL'); bv.width = .0022; bv.segments = 2; bv.angle_limit = math.radians(50); apply(bk)
patina(bk, fs, 1.05)
high.append(bk)
fr = []
for s in S:
    ring = [(s * (.0330 + .0270 * math.copysign(abs(math.cos(t)) ** .75, math.cos(t))), .0035 + .0190 * math.copysign(abs(math.sin(t)) ** .8, math.sin(t)),
             .1075 - .016 * (abs(.0330 + .0270 * math.cos(t)) / .06) ** 2) for t in np.linspace(0, 2 * math.pi, 18, endpoint=False)]
    fr.append(wire('rim', place(ring), [.0021 if q[1] > .010 else .0012 for q in ring], 5, True))
    fr.append(wire('temple', place([(s * .0600, .013, .0915), (s * .0760, .012, .062), (s * .0850, .010, .020), (s * .0900, .004, -.006)]), .0022, 5))
fr.append(wire('bridge', place([(-.0085, .010, .1060), (0, .0135, .1085), (.0085, .010, .1060)]), .0022, 5))
fr.append(wire('pen', [(-.153, 1.304, .352), (-.151, 1.300, .352), (-.055, 1.146, .384), (-.042, 1.124, .388)], [.003, .0078, .0074, .0015], 7, color='#6d7268'))
fr += sign()


def material(name, vertex=True):
    m = bpy.data.materials.new(name); m.use_nodes = True
    t = m.node_tree; b = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Roughness'].default_value = .60; b.inputs['Metallic'].default_value = .2
    if vertex:
        a = t.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Color'; t.links.new(a.outputs['Color'], b.inputs['Base Color'])
    return m, t, b


def strokes():
    """手塑的刀痕：比體積格子還細的起伏，烘進法線貼圖"""
    m, t, b = material('clay'); N, L_ = t.nodes.new, t.links.new
    co = N('ShaderNodeTexCoord'); last = None
    for scale, stretch, dist, st in ((38, (1, 1, .45), .0040, .55), (95, (1, 1, .35), .0016, .55), (230, (1, 1, 1), .0006, .45)):
        mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch; mp.inputs['Rotation'].default_value = (.4, .5, .3)
        nz = N('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = 2; nz.inputs['Distortion'].default_value = .8
        bp = N('ShaderNodeBump'); bp.inputs['Strength'].default_value = st; bp.inputs['Distance'].default_value = dist
        L_(co.outputs['Object'], mp.inputs['Vector']); L_(mp.outputs['Vector'], nz.inputs['Vector']); L_(nz.outputs[0], bp.inputs['Height'])
        if last: L_(last.outputs['Normal'], bp.inputs['Normal'])
        last = bp
    L_(last.outputs['Normal'], b.inputs['Normal'])
    return m, t, b


clay, ct, cb = strokes()
flat, _, _ = material('wire')
for o in high: o.data.materials.clear(); o.data.materials.append(clay)
for o in fr: o.data.materials.clear(); o.data.materials.append(flat)


def only(objs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]


show = high + fr
if FAST == 1:
    import time; t0 = time.time()
    SIZE, want_tris = 1024, dict(head=4200, body=8200, rock=2200, book=700)
    low = []
    for h in high:
        o = h.copy(); o.data = h.data.copy(); o.name = h.name + '_low'; bpy.context.collection.objects.link(o)
        d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, want_tris[h.name] * TRIS / 14000 / sum(len(p.vertices) - 2 for p in h.data.polygons)); d.use_collapse_triangulate = True
        apply(o)
        while o.data.color_attributes: o.data.color_attributes.remove(o.data.color_attributes[0])
        low.append(o)
    # 展開貼圖座標：頭放大，臉才清楚
    only(low); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=.002, area_weight=.3)
    bpy.ops.object.mode_set(mode='OBJECT')
    for o, k in zip(low, (2.1, 1.05, .62, 1.)):
        uv = o.data.uv_layers.active.data; a = np.empty(len(uv) * 2, np.float32); uv.foreach_get('uv', a); uv.foreach_set('uv', a * k)
    only(low); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(rotate=True, margin=.003)
    bpy.ops.object.mode_set(mode='OBJECT')
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 4; sc.cycles.device = 'CPU'
    bronze, bt, bb = material('bronze', False)
    imgs = {}
    for kind in ('NORMAL', 'EMIT'):
        im = bpy.data.images.new('statue-' + kind.lower(), SIZE, SIZE); im.colorspace_settings.name = 'Non-Color' if kind == 'NORMAL' else 'sRGB'
        nd = bt.nodes.new('ShaderNodeTexImage'); nd.image = im; imgs[kind] = (im, nd)
    for o in low: o.data.materials.clear(); o.data.materials.append(bronze); o.data.polygons.foreach_set('use_smooth', np.ones(len(o.data.polygons), bool))
    # 顏色用自發光烘，不受光影響
    em, out = ct.nodes.new('ShaderNodeEmission'), next(n for n in ct.nodes if n.type == 'OUTPUT_MATERIAL')
    ct.links.new(next(n for n in ct.nodes if n.type == 'VERTEX_COLOR').outputs['Color'], em.inputs['Color'])
    for kind, (im, nd) in imgs.items():
        bt.nodes.active = nd
        ct.links.new((em if kind == 'EMIT' else cb).outputs[0], out.inputs['Surface'])
        for n, (h, o) in enumerate(zip(high, low)):
            bpy.ops.object.select_all(action='DESELECT'); h.select_set(True); o.select_set(True); bpy.context.view_layer.objects.active = o
            for q in high + low: q.hide_render = q not in (h, o)
            bpy.ops.object.bake(type=kind, use_selected_to_active=True, cage_extrusion=.012, max_ray_distance=.03, margin=6, use_clear=n == 0)
    ct.links.new(cb.outputs[0], out.inputs['Surface'])
    for q in low: q.hide_render = False
    bt.links.new(imgs['EMIT'][1].outputs['Color'], bb.inputs['Base Color'])
    nm = bt.nodes.new('ShaderNodeNormalMap'); bt.links.new(imgs['NORMAL'][1].outputs['Color'], nm.inputs['Color']); bt.links.new(nm.outputs['Normal'], bb.inputs['Normal'])
    for im, _ in imgs.values(): im.pack()
    for h in high: bpy.data.objects.remove(h)
    show = []
    for name, L_ in (('statue', low), ('details', fr)):
        only(L_); bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; o.name = o.data.name = name; show.append(o)
        print(name, sum(len(p.vertices) - 2 for p in o.data.polygons), '個三角形')
    only(show)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_yup=True, export_image_format='WEBP', export_image_quality=80,
                              export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_animations=False, export_skins=False, export_morph=False)
    print('輸出', OUT, os.path.getsize(OUT) // 1024, 'KB', '烘貼圖', round(time.time() - t0), '秒')

if SHOTS:
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_EEVEE'
    for o in fr if FAST > 1 else ():
        if o.name.startswith(('s', 'ring')) : o.hide_render = 'sign' not in opt('--views', '')
    sc.render.resolution_x, sc.render.resolution_y = 720, 945
    sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .6, .65, 1)
    w.node_tree.nodes['Background'].inputs[1].default_value = .75
    for e, rx, rz in ((3.2, 48, 40), (.7, 65, -60)):
        l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.angle = .15
        lo = bpy.data.objects.new('s', l); lo.rotation_euler = (math.radians(rx), 0, math.radians(rz)); sc.collection.objects.link(lo)
    cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
    os.makedirs(SHOTS, exist_ok=True)
    want = opt('--views', 'clay,oct,face,back').split(',')
    cam.sensor_fit = 'HORIZONTAL'; cam.sensor_width = 36
    VIEW = {'front': (0, 4, (-.10, .86, .1), 4.2, 50), 'oct': (30, 5, (-.12, .86, .1), 4.2, 50), 'left': (-40, 6, (-.1, .86, .1), 4.2, 50), 'back': (165, 10, (-.1, .86, 0), 4.2, 50),
            'face': (-27, 1, (0, 1.48, .02), 1.9, 130), 'side': (40, 1, (0, 1.44, .05), 2.0, 110), 'sign': (0, 0, (-1.0, 2.0, -1), 4.6, 60)}
    for name in want:
        sc.render.use_border = sc.render.use_crop_to_border = name == 'clayface'
        sc.render.resolution_percentage = 100
        if name in ('clay', 'clayface'):
            if name == 'clayface':
                sc.render.resolution_percentage = 520
                sc.render.border_min_x, sc.render.border_max_x, sc.render.border_min_y, sc.render.border_max_y = 840 / 1440, 1085 / 1440, 1 - 460 / 1890, 1 - 160 / 1890
            co.location = (-.292, -3.456, 1.065); co.rotation_euler = (math.radians(90 - 4.4), 0, 0); cam.lens = 75
        else:
            yaw, el, tgt, dist, cam.lens = VIEW[name]
            y, e = math.radians(yaw), math.radians(el)
            t = Vector((tgt[0], -tgt[2], tgt[1]))
            co.location = t + dist * Vector((math.sin(y) * math.cos(e), -math.cos(y) * math.cos(e), math.sin(e)))
            co.rotation_euler = (t - co.location).to_track_quat('-Z', 'Y').to_euler()
        sc.render.filepath = os.path.join(os.path.abspath(SHOTS), name + '.png')
        bpy.ops.render.render(write_still=True)
