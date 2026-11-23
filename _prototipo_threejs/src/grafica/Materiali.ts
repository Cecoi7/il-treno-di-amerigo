// La tavolozza e i materiali condivisi.
// Pochi materiali per tutto il mondo: ogni materiale diverso è un "cambio di pennello" per la scheda video.
// Il colore vero sta nei vertici (vedi Costruttore), il materiale decide solo come la luce ci cade sopra.
import * as THREE from 'three';
import { panniVento } from './shader/panni';
import { acquaMare } from './shader/mare';
import { superficiMondo } from './shader/superfici';

/** Un colore dalla tavolozza (sRGB, come si scrive in CSS); Three.js lo converte da solo. */
export const col = (hex: string) => new THREE.Color(hex);

/**
 * La tavolozza di Napoli, autunno 1946: caldi ma polverosi, mai accesi.
 * Il tufo giallo, l'intonaco rosa e ocra scrostato, la calce, il piperno grigio delle strade.
 */
export const NAPOLI = {
  facciate: ['#c8a173', '#c99a83', '#d2b27e', '#b98a6a', '#d6c6a8', '#a99780', '#c4876b', '#bfae8c'],
  zoccolo: '#7d6e60',          // la fascia bassa delle case, più sporca
  cornice: '#e0d3b8',          // marcapiani e cornici delle finestre
  vetro: '#2b2a2c',            // il buio dentro le finestre
  persiane: ['#55684f', '#6a5a44', '#5f6a6a', '#7a5b3e'],
  porta: '#4a3426',
  ferro: '#2f2b28',            // ringhiere
  tetto: '#9a8a76',            // i lastrici solari
  basoli: '#7b736a',           // le pietre scure della strada (il piperno)
  basoliChiari: '#958c80',
  calce: '#d9cfbc',
  macerie: ['#8c7d6c', '#a59684', '#6f6357', '#b8a891'],
  legno: '#6b5038',
  panni: ['#e8e2d4', '#d9d4c8', '#c9b9a1', '#a8b4b8', '#c79a8a', '#e4dcc0', '#8f9a7d'],
  acqua: '#3f6f7a',
};

/** Il tempo che passa, condiviso da tutti gli shader animati (panni al vento, mare). */
export const TEMPO = { value: 0 };

/** Il materiale di quasi tutto: Lambert è il più leggero tra quelli che ricevono le ombre. */
export const MAT_MONDO = superficiMondo(new THREE.MeshLambertMaterial({ vertexColors: true }));

/** Le cose che fanno luce da sole (finestre accese, lumini delle edicole): non serve calcolare la luce. */
export const MAT_LUCI = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });

/** I panni stesi, che si muovono col vento (lo shader è in shader/panni.ts). */
export const MAT_PANNI = panniVento(TEMPO);

/** Il mare del golfo. */
export const MAT_MARE = acquaMare(TEMPO, col(NAPOLI.acqua));
