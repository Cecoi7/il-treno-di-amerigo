"""Fase 2 (eseguito una volta sola, tenuto per memoria): sposta le frasi della storia in data/testi.js.

Si spostano solo le stringhe che sono un argomento intero (dopo '(' ',' '[' '?' ':' e prima di
',' ')' ']' '}' ':'), con almeno uno spazio: frasi, non nomi o chiavi. Le frasi composte con '+'
restano nel codice. Alla fine si controlla che rimettendo le stringhe al loro posto il file torni
identico all'originale.
"""
import json, os, re

QUI = os.path.dirname(os.path.abspath(__file__))
G = os.path.join(os.path.dirname(QUI), 'Il-Treno-di-Amerigo')
FILE = ['guerra', 'napoli', 'treno', 'modena', 'natale', 'finale']
PRIMA = set('(,[?:')
DOPO = set(',)]}:')

def token(t):
    """Restituisce le stringhe '...' e "..." del codice come (inizio, fine), saltando commenti, template e regex."""
    i, n, out, prev = 0, len(t), [], ''
    while i < n:
        c = t[i]
        if c in ' \t\r\n':
            i += 1; continue
        if t.startswith('//', i):
            i = t.find('\n', i); i = n if i < 0 else i; continue
        if t.startswith('/*', i):
            i = t.index('*/', i) + 2; continue
        if c in '\'"':
            j = i + 1
            while t[j] != c:
                j += 2 if t[j] == '\\' else 1
            out.append((i, j + 1)); i = j + 1; prev = 'str'; continue
        if c == '`':
            j = i + 1
            while t[j] != '`':
                j += 2 if t[j] == '\\' else 1
            i = j + 1; prev = 'str'; continue
        if c == '/' and (prev == '' or prev in '(,=:[!&|?{};+-*%<>~^'):
            j, cls = i + 1, False
            while True:
                ch = t[j]
                if ch == '\\': j += 2; continue
                if ch == '[': cls = True
                elif ch == ']': cls = False
                elif ch == '/' and not cls: break
                j += 1
            j += 1
            while j < n and t[j].isalpha(): j += 1
            i = j; prev = 'str'; continue
        if c.isalnum() or c in '_$':
            j = i
            while j < n and (t[j].isalnum() or t[j] in '_$'): j += 1
            w = t[i:j]; prev = '' if w in ('return', 'typeof', 'case', 'await', 'in', 'of') else 'id'
            i = j; continue
        prev = c; i += 1
    return out

def valore(lit):
    """Il valore JavaScript di una stringa '...' o "..." semplice."""
    s, q, out, i = lit[1:-1], lit[0], [], 0
    while i < len(s):
        if s[i] == '\\':
            e = s[i + 1]
            if e == 'n': out.append('\n'); i += 2
            elif e == 't': out.append('\t'); i += 2
            elif e == 'u': out.append(chr(int(s[i + 2:i + 6], 16))); i += 6
            elif e == 'x': out.append(chr(int(s[i + 2:i + 4], 16))); i += 4
            else: out.append(e); i += 2
        else:
            out.append(s[i]); i += 1
    return ''.join(out)

def vicino(t, a, verso):
    k = a
    while 0 <= k < len(t) and t[k] in ' \t\r\n': k += verso
    return t[k] if 0 <= k < len(t) else ''

def main():
    dati, righe_dati, totale = {}, [], 0
    for nome in FILE:
        p = os.path.join(G, 'src', 'story', nome + '.js')
        t = open(p, encoding='utf-8').read()
        presi, chiavi, n = [], {}, 0
        for a, b in token(t):
            lit = t[a:b]; v = valore(lit)
            if ' ' not in v or len(v) < 6: continue
            if vicino(t, a - 1, -1) not in PRIMA or vicino(t, b, 1) not in DOPO: continue
            # niente confronti: "x===' ...'" è logica, non testo
            if re.search(r'(===|!==|==|!=)\s*$', t[max(0, a - 4):a]): continue
            if v not in chiavi:
                n += 1; k = '%s_%03d' % (nome, n); chiavi[v] = k; dati[k] = v
                riga = t.count('\n', 0, a) + 1
                righe_dati.append((k, v, nome, riga))
            presi.append((a, b, chiavi[v]))
        nuovo, ultimo = [], 0
        for a, b, k in presi:
            nuovo.append(t[ultimo:a]); nuovo.append('TESTI.' + k); ultimo = b
        nuovo.append(t[ultimo:]); nuovo = ''.join(nuovo)
        # controllo: rimettendo le stringhe originali si torna al file di prima
        back, ultimo, pos = [], 0, 0
        for a, b, k in presi:
            i = nuovo.index('TESTI.' + k, pos)
            back.append(nuovo[ultimo:i]); back.append(t[a:b]); ultimo = pos = i + len('TESTI.' + k)
        back.append(nuovo[ultimo:])
        assert ''.join(back) == t, nome
        open(p, 'w', encoding='utf-8', newline='\n').write(nuovo)
        totale += len(presi)
        print('%-8s %3d frasi spostate (%d diverse)' % (nome, len(presi), n))
    out = ['"use strict";',
           '/* Tutte le frasi della storia (narrazione, dialoghi, scelte, obiettivi, schede), capitolo per capitolo.',
           '   Si possono correggere qui senza toccare il codice. Il nome di ogni frase (es. napoli_014) è quello',
           '   usato nei file src/story/*.js; il commento dice in che riga del capitolo compare la prima volta.',
           '   Le poche frasi che contengono un numero o un nome che cambia (es. «'"'"'+best+'"'"' rimbalzi») restano nel codice. */',
           'const TESTI = Object.freeze({']
    cap = None
    for k, v, nome, riga in righe_dati:
        if nome != cap:
            out.append('\n  /* ===== %s ===== */' % nome); cap = nome
        out.append('  %s: %s,  // %s.js:%d' % (k, json.dumps(v, ensure_ascii=False), nome, riga))
    out.append('});')
    open(os.path.join(G, 'data', 'testi.js'), 'w', encoding='utf-8', newline='\n').write('\n'.join(out) + '\n')
    print('totale', totale, 'usi,', len(dati), 'frasi in data/testi.js')

if __name__ == '__main__':
    main()
