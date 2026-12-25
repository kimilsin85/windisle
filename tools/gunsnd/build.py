"""총소리 만들기: 공개 녹음(CC0)을 자르고 겹쳐 gsnd.js 한 파일로 묶는다.
사용법: python3 build.py <녹음 폴더> <gsnd.js 저장 위치> [미리듣기 wav 폴더]
필요: numpy, scipy, ffmpeg. 녹음 출처는 README.md"""
import sys, os, subprocess, base64, json
import numpy as np
from scipy.signal import butter, sosfilt
SR = 44100
SRC, OUT = sys.argv[1], sys.argv[2]
WAV = sys.argv[3] if len(sys.argv) > 3 else None
LIB = SRC + '/ffsl/x/Prepared SFX Library/'
rng = np.random.default_rng(7)
_c = {}

def load(f):
    if f not in _c:
        r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
        _c[f] = np.frombuffer(r.stdout, np.float32).astype(np.float64)
    return _c[f]

def rate(x, r):
    n = int(len(x) / r)
    return np.interp(np.arange(n) * r, np.arange(len(x)), x)

def body(x, k=.55):
    """녹음은 첫 순간만 크고 몸통이 작다. 몸통을 끌어올려 작은 스피커에서도 들리게 한다"""
    w = int(.006 * SR); e = np.sqrt(np.convolve(x * x, np.ones(w) / w, 'same')) + 1e-4
    return x * (e / e.max() + .01) ** -k

def shot(f, at, d, r=1.0):
    """at초 근처에서 가장 큰 순간을 찾아 바로 앞부터 d초를 자른다"""
    x = load(f)
    a = max(0, int((at - .06) * SR)); w = np.abs(x[a:a + int(.16 * SR)])
    k = a + int(np.argmax(w > .35 * w.max())); k = max(0, k - 40)
    y = x[k:k + int(d * r * SR) + 10].copy()
    y = rate(y, r)[:int(d * SR)]
    y = body(y)
    y[:20] *= np.linspace(0, 1, 20)
    return y / (np.abs(y).max() + 1e-9)

def cut(f, a, b, r=1.0):
    y = rate(load(f)[int(a * SR):int(b * SR)], r)
    n = min(200, len(y) // 4); y = y.copy(); y[:n] *= np.linspace(0, 1, n); y[-n:] *= np.linspace(1, 0, n)
    return y / (np.abs(y).max() + 1e-9)

def filt(x, kind, f, o=2): return sosfilt(butter(o, f, kind, fs=SR, output='sos'), x)
def env(x, tau, hold=0.0):
    t = np.arange(len(x)) / SR
    return x * np.exp(-np.maximum(0, t - hold) / tau)
def thump(f0, f1, d, tau, sweep=.05):
    t = np.arange(int(d * SR)) / SR
    f = f1 + (f0 - f1) * np.exp(-t / sweep)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / tau) * np.minimum(1, t / .002)
def noise(d): return rng.standard_normal(int(d * SR)) * .3
def mix(d, *ls):
    y = np.zeros(int(d * SR))
    for v, dl, x in ls:
        a = int(dl * SR); n = min(len(x), len(y) - a)
        if n > 0: y[a:a + n] += v * x[:n]
    return y
def fin(x, drive=1.4, peak=.89, fade=.06):
    x = filt(x, 'highpass', 35); x = x / (np.abs(x).max() + 1e-9)
    x = np.tanh(x * drive) / np.tanh(drive)
    n = int(fade * SR); x[-n:] *= np.linspace(1, 0, n) ** 2
    return x / np.abs(x).max() * peak

S = {}
def add(name, *v): S.setdefault(name, []).extend(v)

# 권총: 45구경의 짧고 단단한 소리
for f, at, r in [('1911/A_42P', .94, 1), ('1911/A_42P', 5.0, 1.03), ('Walther PPQ/X_31P', 1.08, .95)]:
    s = shot(LIB + f + '.wav', at, .42, r)
    add('g-pistol', fin(mix(.42, (1, 0, env(s, .09, .02)), (.3, 0, thump(210, 75, .2, .04)), (.25, 0, env(filt(s, 'highpass', 2500), .02))), 1.6))
# 쌍권총: 22구경의 가볍고 높은 소리
for f, at, r in [('Ruger Mark III/R_35P', .48, 1.22), ('Ruger Mark III/R_35P', 4.48, 1.3), ('Bersa/F_47P', .33, 1.35), ('Bersa/F_47P', 4.4, 1.28)]:
    s = filt(shot(LIB + f + '.wav', at, .24, r), 'highpass', 260)
    add('g-dual', fin(mix(.24, (1, 0, env(s, .045, .012)), (.5, 0, env(filt(s, 'highpass', 3000), .02))), 1.5, fade=.05))
# 산탄총: 두껍고 넓게 퍼지는 소리 뒤에 펌프 당기는 소리
rack = SRC + '/sgr/ShotgunSounds/Rack.mp3'
rk = filt(cut(rack, .56, .98), 'lowpass', 7500)
for f, at, r in [('Mossberg/N_26P', .78, .92), ('Nova/O_17P', .69, .9), ('Model 12/K_17P', .9, .88)]:
    s = shot(LIB + f + '.wav', at, .75, r)
    add('g-shotgun', fin(mix(.86, (1, 0, env(s, .2, .05)), (.42, 0, thump(150, 48, .45, .09)), (.5, 0, env(filt(noise(.4), 'lowpass', 1800), .07)), (.34, .36, rk)), 2.0))
# 기관총: 아주 짧게 끊기는 묵직한 소리(연사해도 뭉개지지 않게)
for f, at, r in [('AK-47/C_28P', .61, 1.05), ('AK-47/C_28P', 3.25, 1.08), ('AK-47/C_28P', 6.02, 1.02), ('AK-47/C_28P', 9.15, 1.06)]:
    s = shot(LIB + f + '.wav', at, .2, r)
    add('g-mg', fin(mix(.2, (1, 0, env(s, .032, .012)), (.35, 0, thump(170, 80, .12, .025)), (.2, .045, env(filt(noise(.05), 'bandpass', [2500, 5000]), .008))), 1.7, fade=.05))
# 로켓: 둔탁한 발사와 뒤로 길게 뻗는 분사음
for f, r in [('cannon_02', .85), ('bang_09', .75)]:
    s = shot(SRC + f'/bang/{f}.ogg', .06, .8, r); d = 1.25; n = filt(noise(d), 'bandpass', [350, 3800], 1); t = np.arange(len(n)) / SR
    jet = n * np.minimum(1, t / .05) * np.exp(-np.maximum(0, t - .12) / .33) * (1 + .35 * np.sin(2 * np.pi * 27 * t))
    add('g-rocket', fin(mix(d, (.9, 0, env(s, .2, .04)), (.5, 0, thump(115, 42, .5, .12)), (1.0, .03, jet / np.abs(jet).max())), 1.5, fade=.25))
# 화로포: 낮은 대포와 불길이 확 이는 소리
for f, at, r in [('cannon_01', .08, .62), ('bang_03', .07, .8)]:
    s = shot(SRC + f'/bang/{f}.ogg', at, 1.0, r); d = 1.2; n = filt(noise(d), 'lowpass', 1100, 1); t = np.arange(len(n)) / SR
    fire = n * np.minimum(1, t / .09) * np.exp(-np.maximum(0, t - .15) / .3) * (1 + .5 * filt(noise(d), 'lowpass', 30) * 12)
    add('g-furnace', fin(mix(d, (.9, 0, env(s, .3, .06)), (.55, 0, thump(100, 38, .7, .18)), (.8, .02, fire / np.abs(fire).max())), 1.7, fade=.2))
# 번개 창: 찢어지는 방전음과 짧은 천둥
for f, at, r, bz in [('Tikka/W_24P', .75, 1.15, 118), ('Arisaka/E_18P', .38, 1.2, 97)]:
    s = shot(LIB + f + '.wav', at, .9, r); d = .9; t = np.arange(int(d * SR)) / SR
    cr = filt(noise(d), 'highpass', 1800) * (rng.random(len(t) // 220 + 1).repeat(220)[:len(t)] > .55) * np.exp(-t / .13)
    zz = np.sign(np.sin(2 * np.pi * np.cumsum(bz * (6 * np.exp(-t / .05) + 1)) / SR)) * np.exp(-t / .1); zz = filt(zz, 'bandpass', [500, 6000])
    add('g-spear', fin(mix(d, (.7, 0, env(s, .16, .02)), (.75, 0, cr / np.abs(cr).max()), (.5, 0, zz / np.abs(zz).max()), (.3, .01, thump(170, 55, .5, .1))), 1.6, fade=.2))
# 적의 장총
for f, at in [('Model 1894/L_23P', .57), ('Mosin Nagant/M_21P', 5.01), ('Model 1894/L_23P', 4.12)]:
    s = filt(shot(LIB + f + '.wav', at, .5, .92), 'lowpass', 4200)
    add('g-enemy', fin(mix(.5, (1, 0, env(s, .11, .02)), (.22, 0, thump(150, 65, .2, .05))), 1.3))
# 폭발
ch = load(SRC + '/chunk/a.mp3')
for f, r, a in [('cannon_02', .7, .02), ('bang_01', .6, .02), ('bang_09', .62, .02)]:
    s = shot(SRC + f'/bang/{f}.ogg', a + .02, 1.3, r)
    add('g-boom', fin(mix(1.35, (1, 0, env(s, .38, .06)), (.7, 0, env(ch[:int(1.3 * SR)] / np.abs(ch).max(), .35, .1)), (.5, 0, thump(95, 36, .8, .2)), (.7, .01, env(filt(noise(.9), 'lowpass', 2600), .16))), 2.0, fade=.35))
s = shot(SRC + '/bang/cannon_02.ogg', .02, 2.2, .55)
add('g-boombig', fin(mix(2.3, (.9, 0, env(s, .6, .1)), (1, 0, env(ch[:int(2.3 * SR)] / np.abs(ch).max(), .7, .3)), (.55, 0, thump(80, 30, 1.3, .36)), (.8, .02, env(filt(noise(1.6), 'lowpass', 1900), .3))), 2.0, fade=.7))
# 장전(시작·끝 두 도막: 끝 도막은 장전이 끝날 때 맞춰 울린다)
P = lambda x: filt(x, 'lowpass', 9000)
a, b, c = SRC + '/rel/a.wav', SRC + '/rel/b.wav', SRC + '/rel/c.wav'
add('r-pistol-a', fin(P(cut(a, .12, .5)), 1, fade=.05)); add('r-pistol-b', fin(P(cut(a, 1.2, 1.58)), 1, fade=.05))
add('r-mg-a', fin(P(cut(b, .2, .62, .85)), 1, fade=.05)); add('r-mg-b', fin(P(cut(b, .98, 1.5, .85)), 1, fade=.05))
sh = SRC + '/sgr/ShotgunSounds/First Shell.mp3'
add('r-shell', fin(filt(cut(sh, .32, .62), 'lowpass', 7000), 1, fade=.05), fin(filt(cut(sh, .32, .62, .93), 'lowpass', 7000), 1, fade=.05)); add('r-pump', fin(rk, 1, fade=.05))
add('r-tube-a', fin(mix(.45, (1, 0, P(cut(b, .2, .5, .6))), (.6, 0, thump(120, 70, .2, .06))), 1.2, fade=.08)); add('r-tube-b', fin(mix(.5, (1, 0, P(cut(c, 0, .4, .7))), (.7, .06, thump(110, 55, .3, .08))), 1.2, fade=.08))

out = {}
tot = 0
for n, vs in S.items():
    out[n] = []
    for i, v in enumerate(vs):
        raw = v.astype(np.float32).tobytes()
        if WAV:
            os.makedirs(WAV, exist_ok=True)
            subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', f'{WAV}/{n}_{i}.wav'], input=raw, check=True)
        m = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '80k', '-ar', '32000', '-f', 'mp3', '-'], input=raw, capture_output=True, check=True).stdout
        tot += len(m); out[n].append(base64.b64encode(m).decode())
open(OUT, 'w').write('// 총소리(공개 녹음 CC0 편집본). 만드는 법과 출처: tools/gunsnd/README.md\nwindow.GSND=' + json.dumps(out, separators=(',', ':')) + ';\n')
print(len(S), 'sounds', sum(map(len, S.values())), 'clips', tot // 1024, 'KB mp3', os.path.getsize(OUT) // 1024, 'KB js')
