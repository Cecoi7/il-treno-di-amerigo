"""Costruisce «Il Treno di Amerigo.exe» (versione completa) in consegna/.

Non serve installare niente: usa il compilatore C# che Windows ha già
(C:\\Windows\\Microsoft.NET\\Framework64\\v4.0.30319\\csc.exe).
Uso:  python strumenti/costruisci_exe.py
"""
import hashlib, os, struct, subprocess, sys, zipfile

QUI = os.path.dirname(os.path.abspath(__file__))
RADICE = os.path.dirname(QUI)
GIOCO = os.path.join(RADICE, 'Il-Treno-di-Amerigo')
PROG = os.path.join(QUI, 'programma')
OUT = os.path.join(RADICE, 'consegna')
CSC = r'C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe'
ESCLUSI = {'demo.html'}   # l'exe è la versione completa


def icona(dst):
    """Un .ico con dentro i PNG già disegnati (256, 64, 48, 32, 16)."""
    imgs = []
    for s in (256, 64, 48, 32, 16):
        with open(os.path.join(PROG, 'icona-%d.png' % s), 'rb') as f:
            imgs.append((s, f.read()))
    head = struct.pack('<HHH', 0, 1, len(imgs))
    off = 6 + 16 * len(imgs)
    dirs, data = b'', b''
    for s, png in imgs:
        dirs += struct.pack('<BBBBHHII', s % 256, s % 256, 0, 0, 1, 32, len(png), off + len(data))
        data += png
    with open(dst, 'wb') as f:
        f.write(head + dirs + data)


def main():
    os.makedirs(OUT, exist_ok=True)
    zp = os.path.join(PROG, 'gioco.zip')
    h = hashlib.sha1()
    with zipfile.ZipFile(zp, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for base, _, files in os.walk(GIOCO):
            for f in sorted(files):
                if f in ESCLUSI:
                    continue
                p = os.path.join(base, f)
                rel = os.path.relpath(p, GIOCO).replace('\\', '/')
                z.write(p, rel)
                h.update(rel.encode())
                with open(p, 'rb') as fh:
                    h.update(fh.read())
    versione = h.hexdigest()[:10]
    ico = os.path.join(PROG, 'icona.ico')
    icona(ico)
    src = open(os.path.join(PROG, 'Treno.cs'), encoding='utf-8').read().replace('__VERSIONE__', versione)
    cs = os.path.join(PROG, '_Treno_build.cs')
    with open(cs, 'w', encoding='utf-8-sig') as f:
        f.write(src)
    exe = os.path.join(OUT, 'Il Treno di Amerigo.exe')
    cmd = [CSC, '/nologo', '/target:winexe', '/optimize+', '/codepage:65001', '/out:' + exe, '/win32icon:' + ico,
           '/resource:' + zp + ',gioco.zip', '/r:System.IO.Compression.dll', '/r:System.IO.Compression.FileSystem.dll',
           '/r:System.Windows.Forms.dll', cs]
    r = subprocess.run(cmd, capture_output=True, text=True)
    print(r.stdout, r.stderr)
    if r.returncode:
        sys.exit('compilazione fallita')
    os.remove(cs)
    os.remove(zp)
    print('fatto: %s  (%.2f MB, versione %s)' % (exe, os.path.getsize(exe) / 1e6, versione))


if __name__ == '__main__':
    main()
