"""Przygotowanie dźwięków: cięcie, strój, odwracanie i warstwy z nagrań strzelnicy oraz kwestie z edge-tts.
   D:\\Python313\\python.exe narzedzia/dzwieki.py [glosy|efekty]   (bez argumentu: wszystko; surowe głosy zostają w Temp)"""
import asyncio, json, os, subprocess, sys, tempfile
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, stft, istft, fftconvolve
from scipy.ndimage import uniform_filter1d
SR = 48000; K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WE = os.path.join(os.path.dirname(K), 'strzelnica-dla-znajomego', 'dzwieki-wav'); WY = os.path.join(K, 'zasoby', 'dzwieki')
TMP = os.path.join(tempfile.gettempdir(), 'kukurydziad-glosy'); os.makedirs(TMP, exist_ok=True)
rng = np.random.default_rng(333); lista = {}

def r(p, mono=True):
    sr, x = wavfile.read(p if os.path.isabs(p) else f'{WE}/{p}.wav'); assert sr == SR, p
    x = x.astype(float) / (1 if x.dtype.kind == 'f' else np.iinfo(x.dtype).max)
    return x.mean(1) if mono and x.ndim > 1 else x
def odm(p, n): return [r(f'{p}_{i}') for i in range(1, n + 1)]
def st(x, f): return np.interp(np.arange(0, len(x) - 1, f), np.arange(len(x)), x)          # strój i tempo razem, jak taśma
def fl(x, typ, hz, rz=2): return sosfilt(butter(rz, hz, typ, fs=SR, output='sos'), x)
def suma(cz, dl=None):
    n = int(dl * SR) if dl else max(int(t * SR) + len(x) for t, x, g in cz); w = np.zeros(n)
    for t, x, g in cz:
        i = int(t * SR); x = x[:max(0, n - i)]; w[i:i + len(x)] += x * g
    return w
def ob(x, a=.004, b=.03):                                                                    # brzegi do zera, bez trzasków
    x = x - x.mean(); a, b = min(int(a * SR), len(x) // 2), min(int(b * SR), len(x) // 2); x = x.copy()
    x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b) ** 2; return x
def norm(x, rms=None, pk=.8):
    x = x / (abs(x).max() + 1e-9) * pk
    if rms:                                                                                 # głośność z części głośnych, szczyty miękko
        o = np.sqrt(np.maximum(0, uniform_filter1d(x ** 2, 4800))); g = 10 ** (rms / 20) / np.sqrt((x[o > o.max() * .15] ** 2).mean()); x = np.tanh(x * g / pk) * pk
    return x
def ziarna(zr, dl, co, glos=lambda t: 1, tempo=(.8, 1.25)):                                   # gęste sypanie krótkich nagrań
    t, cz = 0, []
    while t < dl: cz.append((t, ob(st(zr[rng.integers(len(zr))], rng.uniform(*tempo)), .002, .02), glos(t) * rng.uniform(.4, 1))); t += (co(t) if callable(co) else co) * rng.uniform(.5, 1.5)
    return suma(cz, dl)
def petla(x, zakl=.6):                                                                       # koniec przechodzi w początek, po .1 s zapasu z obu stron (gra krąży od .1 do końca − .1)
    n = int(zakl * SR); k = np.linspace(0, 1, n)[(slice(None),) + (None,) * (x.ndim - 1)]
    y = x[:-n].copy(); y[:n] = x[:n] * np.sqrt(k) + x[-n:] * np.sqrt(1 - k); p = SR // 10; return np.concatenate([y[-p:], y, y[:p]])
def zapisz(nazwa, x, q=4):
    if not nazwa.endswith('-petla'): x = np.concatenate([np.zeros(144), x, np.zeros(480)])            # 3 ms ciszy: koder nie rozmazuje ataku na brzeg
    lista.setdefault(nazwa, 0); lista[nazwa] += 1; kan = x.shape[1] if x.ndim > 1 else 1
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(kan), '-i', '-', '-c:a', 'libvorbis', '-q:a', str(q), f'{WY}/{nazwa}_{lista[nazwa]}.ogg'], input=x.astype('<f4').tobytes(), check=True)
def rb(x, stroj=1, tempo=1, formant='shifted'):
    w = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'rubberband=pitch={stroj}:tempo={tempo}:formant={formant}', '-f', 'f32le', '-'], input=x.astype('<f4').tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(w, '<f4').astype(float)
def szept(x):                                                                                # szept: obwiednia mowy zostaje, dźwięczność zastępuje szum
    _, _, S = stft(x, SR, nperseg=1024, noverlap=768); A = np.exp(uniform_filter1d(np.log(abs(S) + 1e-6), 9, axis=0))
    _, _, N = stft(rng.normal(size=len(x) + 2048), SR, nperseg=1024, noverlap=768); _, y = istft(A * N[:, :S.shape[1]] / (abs(N).mean() + 1e-9), SR, nperseg=1024, noverlap=768)
    return fl(y[:len(x)], 'high', 350, 1)

def efekty():
    liscie = odm('kroki/sciolka', 6); trawa = odm('kroki/trawa', 6); drewno = odm('trafienia/drewno', 4); ziemia = odm('trafienia/ziemia', 4); plachta = odm('tarcza/plachta', 3)
    stuk = odm('kroki/drewno', 6); metal = odm('trafienia/metal', 4); oddwd, oddwy = odm('oddech/wdech-usta', 4), odm('oddech/wydech-usta', 3); L = [fl(x / abs(x).max(), 'high', 500) for x in liscie]
    for i in range(6):
        zapisz('krok-ziemia', norm(ob(r(f'kroki/sciezka_{i+1}')))); zapisz('krok-droga', norm(ob(r(f'kroki/zwir_{i+1}')))); zapisz('krok-drewno', norm(ob(stuk[i])))
        zapisz('krok-lan', norm(ob(suma([(0, trawa[i] / abs(trawa[i]).max(), .5), (.02, L[i], .8), (.09, L[(i + 2) % 6], .45)]))))
    obw = lambda t: np.sin(np.pi * min(1, t / 1.5)) ** .7 + .02
    for i in range(4):
        zapisz('lan-szelest', norm(ob(ziarna(L, 1.8, .035, obw), .05, .2), pk=.6)); zapisz('lan-bieg', norm(ob(ziarna(L + trawa, 1.6, .016, obw, (.7, 1.4)), .03, .2), pk=.8))
    zapisz('lan-szelest-petla', norm(petla(ziarna(L, 9.6, .03, lambda t: .7 + .3 * np.sin(t * 2.1))), pk=.6)); zapisz('lan-bieg-petla', norm(petla(ziarna(L + trawa, 7.6, .014, tempo=(.7, 1.4))), pk=.7))
    w = r('tlo/wawoz', False)[SR:-SR]; zapisz('wiatr-petla', norm(petla(w, 3), pk=.7), 3)
    for i in range(4):
        zapisz('oddech', norm(ob(suma([(0, oddwd[i], .5), (.85, oddwy[i % 3], .8)]))))
        a, b = st(oddwd[i], .52), st(oddwy[(i + 1) % 3], .42); dl = (len(a) + len(b)) / SR + .1
        zapisz('dziad-oddech', norm(ob(suma([(0, a, .5), (len(a) / SR + .1, b, 1), (0, ziarna(L, dl, .11), .13)]), .05, .3)))
        zapisz('dziad-krok', norm(ob(suma([(0, fl(st(ziemia[i], .5), 'low', 500), 1), (.01, st(trawa[i], .6), .5), (.03, st(L[i], .7), .35), (.16, st(L[(i + 3) % 6], .8), .25)]))))
        a = st(oddwy[i % 3], .3); b = st(oddwd[(i + 1) % 4], .33); x = suma([(0, a, 1), (.15, st(oddwy[(i + 1) % 3], .36), .7), (.4, b, .35)]); t = np.arange(len(x)) / SR
        f = 21 + 5 * np.sin(t * 2.2 + i); x = x * (.25 + .75 * np.maximum(0, np.sin(2 * np.pi * np.cumsum(f) / SR)) ** 2); zapisz('dziad-warkot', norm(ob(np.tanh(fl(x, 'low', 1600) / abs(x).max() * 2.5) + .12 * ziarna(L, len(x) / SR, .07), .1, .4)))
        zapisz('trzask-galaz', norm(ob(suma([(0, st(drewno[i], 1.25), 1), (.018 + .01 * i, st(drewno[(i + 1) % 4], 1.6), .6), (.07, L[i], .25)]), .001)))
        zapisz('klodka-krec', norm(ob(suma([(0, fl(r(f'luski/metal_{i+1}')[:3500], 'high', 900), .35), (0, r(f'menu/klik_{i % 3 + 1}'), .8)]), .001, .02), pk=.6))
        # sztućce: łuski i metal o drewno, wyżej
        zapisz('sztucce', norm(ob(suma([(rng.uniform(0, .9), fl(st(r(f'luski/metal_{rng.integers(1, 7)}'), rng.uniform(.85, 1.3)), 'high', 1500), rng.uniform(.3, 1)) for _ in range(5)] + [(.1, fl(st(r(f'szafka/odlozona-metal_{i+1}'), 1.7), 'high', 900), .4)])), pk=.6))
        # skrzypienie: suche stuki drewna coraz gęściej i rzadziej, tak jak naprawdę klei się i puszcza zawias
        d = 1.3 + .2 * i; zaw = [fl(ob(st(x, 1.5)[:1700], .0005, .02), 'band', (350, 3800)) for x in drewno]
        zapisz('drzwi-skrzyp', norm(ob(ziarna_rowno(zaw, d, lambda t: 1 / (38 + 75 * np.sin(np.pi * t / d) ** 2 + 14 * np.sin(t * 9 + i)), lambda t: .15 + np.sin(np.pi * t / d) * (.7 + .3 * np.sin(t * 13))), .03, .15), pk=.6))
        def ruch(t, d, g): z = [fl(ob(st(x, 1.5)[:2600], .001, .02), 'high', 450) for x in L + drewno]; return (t, ziarna_rowno(z, d, lambda s: 1 / (55 + 60 * np.sin(np.pi * s / d)), lambda s: np.sin(np.pi * s / d) ** .6), g)
        x = suma([ruch(.02, .42, 1), ruch(.52, .36, .75), (0, fl(st(plachta[i % 3], 1.3), 'high', 600), .12)], .96); zapisz('pila', norm(ob(x, .01, .02), pk=.7))
        z = [fl(ob(st(x, 1.8)[:1400], .001, .01), 'high', 1500) for x in L]; zapisz('zdrapka', norm(ob(ziarna_rowno(z, .3, lambda t: .008, lambda t: np.sin(np.pi * min(1, t / .3)) ** .5), .01, .04), pk=.5))
        pp = [fl(st(x, .8), 'high', 700) for x in odm('trafienia/papier', 4)]; zapisz('papier', norm(ob(suma([(0, ziarna(pp, .7, .05, lambda t: np.sin(np.pi * t / .7)), 1), (.05, fl(st(plachta[i % 3], 1.6), 'high', 1200), .35)])), pk=.5))
        zapisz('pukanie', norm(ob(suma([(j * (.26 + .03 * i), st(stuk[(i + j) % 6], .8), [1, .85, .95][j]) for j in range(3)]))))
        zapisz('wrony', norm(ob(suma([(.09 * j * (1 + .03 * j), ob(st(plachta[(i + j) % 3], 1.7)[3000:9000], .01, .05), 1 - j * .06) for j in range(12)] + [(0, ziarna(L, 1.4, .04), .3)])), pk=.7))   # łopot i liście zamiast krakania
    for i in range(3): zapisz('klik', norm(ob(r(f'menu/klik_{i+1}'), .001, .01), pk=.5)); zapisz('latarka', norm(ob(r(f'glock/spust-na-pusto_{i+1}'), .001, .02), pk=.5))
    for i in range(2):
        zapisz('klodka-otwarta', norm(ob(suma([(0, r(f'glock/zamek-przod_{i+1}'), .9), (.05, r(f'luski/metal_{i+3}'), .3), (.32, r(f'szafka/odlozona-metal_{i+1}'), .7)]))))
        zapisz('drzwi-trzask', norm(ob(suma([(0, fl(st(stuk[i], .45), 'low', 900), 1), (0, st(drewno[i], .6), .9), (.004, st(ziemia[i], .4), .8), (.07, st(stuk[i + 2], .7), .4), (.13, st(drewno[i + 1], .8), .22), (.02, st(r(f'szafka/odlozona-metal_{i+1}'), .8), .3)]), .001, .1), pk=.95))
        zapisz('deska', norm(ob(suma([(0, st(drewno[i], 1.1), 1), (.05, st(drewno[i + 1], .8), .8), (.55, st(stuk[i], .8), 1), (.68, st(stuk[i + 1], .95), .55), (.77, st(stuk[i + 2], 1.05), .3)]), .001, .1), pk=.9))
    b = st(fl(r('tlo/buczenie')[SR:SR * 3], 'high', 90), 1.35)[:int(.95 * SR)]; stol = fl(b, 'high', 250); bz = suma([(.0, ob(b[:int(.38 * SR)], .02, .05), 1), (0, ob(stol[:int(.38 * SR)], .02, .05), 2), (.55, ob(b[:int(.38 * SR)], .02, .05), 1), (.55, ob(stol[:int(.38 * SR)], .02, .05), 2)], 1.1)
    zapisz('wibracja', norm(bz, pk=.6))

def ziarna_rowno(zr, dl, co, glos):                                                          # jak ziarna, ale równy rytm (zęby piły, zawias): odstęp prawie bez losowania
    t, cz = 0, []
    while t < dl - .03: cz.append((t, zr[rng.integers(len(zr))], glos(t) * rng.uniform(.75, 1))); t += co(t) * rng.uniform(.93, 1.07)
    return suma(cz, dl)

M, Z = 'pl-PL-MarekNeural', 'pl-PL-ZofiaNeural'
GLOSY = {   # nazwa: (głos, tempo, strój, tekst, obróbka)
 'glos-start': (M, '+6%', '+2Hz', 'No siema wszystkim, trzecia trzydzieści trzy, siedzimy w kukurydzy, świerszcze grają, bajka. … Czekajcie. Czemu one przestały?', 'kamera'),
 'glos-oboz': (M, '+4%', '+0Hz', 'Jak to ktoś ogląda: powiesiłem trzy karmniki. Trzy. Pod każdym zdrapka, pod zdrapką cyfra. To do kłódki w stodole. Jak znowu ucichną świerszcze… gasić światło i stać. On nie widzi. On słucha.', 'kamera'),
 'glos-studnia': (M, '-12%', '-4Hz', 'Stary… jestem tu na dole. Podaj rękę.', 'studnia'),
 'glos-studnia2': (M, '-15%', '-10Hz', 'Żartowałem.', 'dziad-studnia'),
 'glos-szopa': (M, '-6%', '-3Hz', 'Jeszcze jeden karmnik i wracam do domu. Jeszcze jeden karmnik i wracam do domu.', 'tasma'),
 'glos-dziadek': (M, '-20%', '+0Hz', 'Tu Dziadek!', 'dziad'),
 'glos-godzina': (M, '-15%', '-3Hz', 'Stary… która godzina?', 'czysty'),
 'glos-bieg1': (M, '+18%', '+12Hz', 'Nie oglądaj się! Leć na światła!', 'czysty'),
 'glos-bieg2': (M, '+20%', '+10Hz', 'On jest za nami, prawda? Nie mów mi. Nie mów mi!', 'czysty'),
 'glos-bieg3': (M, '+20%', '+12Hz', 'Zostawiłem tam karmnik! Dobra, nieważne, biegnij!', 'czysty'),
 'glos-auto': (M, '-4%', '-2Hz', 'Dzięki, stary. Wracamy do domu.', 'czysty'),
 'glos-wyliczanka': (Z, '-18%', '+0Hz', 'Stary Dziad już mocno śpi, stary Dziad już mocno śpi. My się go boimy, na palcach chodzimy.', 'dziecko'),
 'glos-wyliczanka2': (Z, '-22%', '+0Hz', 'Jak się zbudzi, to nas wsadzi.', 'dziecko'),
 'glos-stoj': (M, '-10%', '+0Hz', 'Stój.', 'szept'),
 'glos-imie': (M, '-30%', '+0Hz', 'Chodź tu…', 'szept'),
 # tylko surowiec, bez wpisu w glosy.json
 '_krzyk': (M, '-20%', '+0Hz', 'Aaaaaa!', None), '_s1': (Z, '-10%', '+0Hz', 'Słyszę cię. Zostań z nami. Nie idź.', None), '_s2': (M, '-10%', '+0Hz', 'Jeszcze jeden. Jeszcze jeden. Już niedaleko.', None)}

async def pobierz():
    import edge_tts
    for n, (g, te, stj, txt, _) in GLOSY.items():
        p = f'{TMP}/{n}.mp3'
        if not os.path.exists(p + '.txt') or open(p + '.txt', encoding='utf8').read() != repr((g, te, stj, txt)):
            await edge_tts.Communicate(txt, g, rate=te, pitch=stj).save(p); open(p + '.txt', 'w', encoding='utf8').write(repr((g, te, stj, txt)))
def surowy(n):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{TMP}/{n}.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, '<f4').astype(float)
    o = np.where(np.sqrt(np.maximum(0, uniform_filter1d(x ** 2, 960))) > .004)[0]; return x[max(0, o[0] - 1500):o[-1] + 5000]
def dziad(x, L):
    y = rb(x, .73, .86); w = rb(szept(x), .78, .86); n = len(y); od = st(r('oddech/wydech-usta_2'), .45)
    o = np.sqrt(np.maximum(0, uniform_filter1d(y ** 2, 2400))); o /= o.max(); li = ziarna(L, n / SR, .02); return suma([(.25, np.tanh(y / abs(y).max() * 1.3), 1), (.25, w / abs(w).max(), .3), (.25, li / abs(li).max() * o, .2), (0, od / abs(od).max(), .22)])
def glosy():
    asyncio.run(pobierz()); L = [fl(x / abs(x).max(), 'high', 500) for x in odm('kroki/sciolka', 6)]
    for n, (*_, txt, ob_) in GLOSY.items():
        if not ob_: continue
        x = surowy(n); x /= abs(x).max(); cel = -19
        if ob_ in ('kamera', 'tasma'):
            if ob_ == 'tasma': t = np.arange(len(x)); x = np.interp(t + 90 * np.sin(t / SR * 5.1) + 260 * np.sin(t / SR * 1.3), t, x)   # pływanie taśmy
            x = np.tanh(fl(fl(x, 'high', 280, 3), 'low', 3600, 3) * 3); s = fl(rng.normal(size=len(x)), 'band', (400, 3500)); x = x + s * .012
        elif ob_ == 'studnia' or ob_ == 'dziad-studnia':
            if ob_ != 'studnia': x = dziad(x, L)
            t = np.arange(int(1.6 * SR)) / SR; ir = rng.normal(size=len(t)) * np.exp(-t * 4.5) * .035; ir[0] = 1
            for j in range(1, 9): ir[int(j * .031 * SR)] += .6 ** j                            # odbicia od cembrowiny
            x = fl(fftconvolve(x, ir), 'low', 2200 if ob_ == 'studnia' else 3000)
        elif ob_ == 'dziad': x = dziad(x, L)
        elif ob_ == 'dziecko': y = rb(x, 1.3, .95); w = szept(y); x = w / abs(w).max() * .8 + y / abs(y).max() * .28; cel = -22
        elif ob_ == 'szept': w = szept(x); x = suma([(0, w / abs(w).max(), 1), (.03, st(oddw_(1), .8), .15)]); cel = -21
        zapisz(n, ob(norm(x, cel), .01, .12))
    # krzyk Dziada: głos w dwóch strojach + wydech + odwrócona płachta, szorstko
    k = surowy('_krzyk'); k /= abs(k).max(); 
    for i, (a, b) in enumerate([(.55, 1.5), (.5, 1.35)]):
        x = suma([(0, rb(k, a, .75 + .1 * i), 1), (.03, rb(k, b, .8 + .1 * i), .5), (0, st(oddw_(i + 1), .4), 1), (.02, st(r(f'tarcza/plachta_{i+1}')[::-1], .8), .6)]); t = np.arange(len(x)) / SR
        zapisz('dziad-krzyk', norm(ob(np.tanh(x / abs(x).max() * 4 * (.6 + .4 * np.sin(2 * np.pi * 43 * t)))[:int(2.4 * SR)], .01, .6), pk=.85))
    a, b = szept(surowy('_s1')), szept(surowy('_s2'))
    for x, y in [(a, b[::-1]), (a[::-1], b), (st(b, 1.2)[::-1], st(a, .85)), (b, st(a, 1.15)[::-1])]: zapisz('szept', norm(ob(suma([(0, x, 1), (.35, y, .6)]), .08, .3), -24, .6))
    json.dump({n: v[3] for n, v in GLOSY.items() if v[4]}, open(f'{WY}/glosy.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
def oddw_(i): x = r(f'oddech/wydech-usta_{i}'); return x / abs(x).max()

if __name__ == '__main__':
    co = sys.argv[1:] or ['efekty', 'glosy']; pl = f'{WY}/lista.json'; stare = json.load(open(pl)) if os.path.exists(pl) else {}
    for c in co: globals()[c]()
    json.dump({**stare, **lista}, open(pl, 'w'), indent=0)
    # sprawdzian: każdy plik się dekoduje, nie przesterowuje, ma ciche brzegi; pętle bez skoku na zakładce
    zle = 0
    for n, ile in {**stare, **lista}.items():
        for i in range(1, ile + 1):
            kan = 2 if n == 'wiatr-petla' else 1; x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{WY}/{n}_{i}.ogg', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, '<f4').reshape(-1, kan)[:, 0]
            pk = abs(x).max(); p = SR // 10; X = abs(np.fft.rfft(x)) ** 2; sr = (X * np.fft.rfftfreq(len(x), 1 / SR)).sum() / X.sum()
            brzeg = abs(x[p] - x[len(x) - p]) if n.endswith('-petla') else max(abs(x[0]), abs(x[-1])); lim = 4 * np.diff(x).std() + .01 if n.endswith('-petla') else .02
            if pk > .99 or pk < .2 or brzeg > lim: zle += 1; print('ŹLE', end=' ')
            if i == 1 or brzeg > lim or pk > .99: print(f'{n}_{i} {len(x)/SR:.2f}s szczyt {pk:.2f} rms {20*np.log10(np.sqrt((x**2).mean())):.0f} dB środek widma {sr:.0f} Hz brzeg {brzeg:.3f}')
    print('ZŁYCH', zle, 'MB', sum(os.path.getsize(f'{WY}/{f}') for f in os.listdir(WY)) / 1e6); assert not zle
