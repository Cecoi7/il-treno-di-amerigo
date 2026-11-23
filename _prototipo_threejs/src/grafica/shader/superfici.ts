// Shader (GLSL) delle superfici del mondo: intonaco, pietre della strada, sporco.
// Il colore di base arriva dai vertici (vedi Costruttore); qui gli aggiungiamo il "materiale":
//   - sui MURI: intonaco a chiazze, aloni di umidità che scendono, più sporco vicino alla strada
//   - per TERRA: i basoli, pietre rettangolari a file sfalsate con le fughe scure tra l'una e l'altra
// Tutto è calcolato con la posizione nel mondo (niente texture da scaricare: 0 byte in più).
// Da lontano i dettagli si spengono piano: così non nascono puntini o tremolii (il "moiré").
import * as THREE from 'three';

const GLSL_RUMORE = /* glsl */ `
  // rumore "a valori": numeri casuali agli angoli di una griglia, sfumati tra loro
  float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float rumore(vec3 x){
    vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  // più "ottave" di rumore sommate: macchie grandi con dentro macchie piccole
  float fbm(vec3 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += a * rumore(p); p *= 2.03; a *= 0.5; } return s; }
`;

export function superficiMondo(m: THREE.MeshLambertMaterial): THREE.MeshLambertMaterial {
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPosMondo;\nvarying vec3 vNorMondo;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vPosMondo = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vNorMondo = normalize(mat3(modelMatrix) * objectNormal);`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPosMondo;\nvarying vec3 vNorMondo;\n' + GLSL_RUMORE)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          vec3 p = vPosMondo;
          vec3 n = normalize(vNorMondo);
          float dist = length(cameraPosition - p);
          float vicino = 1.0 - smoothstep(25.0, 90.0, dist);      // i dettagli fini solo da vicino
          if (n.y > 0.7) {
            // ---- per terra: i basoli (60 × 40 cm, file sfalsate) ----
            vec2 q = p.xz / vec2(0.62, 0.42);
            float fila = floor(q.y);
            q.x += fila * 0.5;
            vec2 cella = floor(q), f = fract(q);
            float bordo = min(min(f.x, 1.0 - f.x) * 0.62, min(f.y, 1.0 - f.y) * 0.42);  // metri dal bordo della pietra
            float larghezza = fwidth(q.y) * 0.42;                     // quanto è grande un pixel, in metri
            float fuga = smoothstep(0.012, 0.03 + larghezza, bordo);
            float pietra = 0.84 + 0.3 * h3(vec3(cella, 3.0)) * (0.8 + 0.4 * rumore(vec3(p.xz * 3.0, 2.0)));         // ogni pietra un po' diversa
            float consumo = 0.9 + 0.2 * fbm(vec3(p.xz * 0.9, 1.0));     // lucidata dove si cammina di più
            float k = mix(1.0, mix(0.74, 1.0, fuga) * pietra, vicino * (1.0 - smoothstep(0.0, 0.08, larghezza)));
            diffuseColor.rgb *= k * consumo;
          } else if (n.y > -0.5) {
            // ---- sui muri: intonaco a chiazze, aloni d'acqua che colano, polvere in basso ----
            float chiazze = fbm(p * 0.28);
            float fine = fbm(p * 2.4);
            float colate = fbm(vec3(p.x * 1.6, p.y * 0.12, p.z * 1.6));
            float k = mix(0.7, 1.15, chiazze) * mix(1.0, mix(0.86, 1.06, fine), vicino);
            k *= mix(1.0, 0.78, smoothstep(0.5, 0.78, colate));
            diffuseColor.rgb *= k;
          }
        }`);
  };
  return m;
}
