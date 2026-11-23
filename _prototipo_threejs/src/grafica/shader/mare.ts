// Shader (GLSL) del mare: un solo grande piano, niente onde vere (costerebbero triangoli).
// Il movimento è finto e sta tutto nel colore: piccole increspature che cambiano la luce
// e un luccichio dove si riflette il sole del pomeriggio. Più lontano, il mare si confonde con la foschia.
import * as THREE from 'three';

export function acquaMare(tempo: { value: number }, colore: THREE.Color): THREE.MeshLambertMaterial {
  const m = new THREE.MeshLambertMaterial({ color: colore });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uTempo = tempo;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMondo;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvMondo = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uTempo;\nvarying vec3 vMondo;')
      .replace(
        '#include <dithering_fragment>',
        `#include <dithering_fragment>
        // increspature: tre onde di direzioni diverse sommate tra loro
        vec2 p = vMondo.xz;
        float onde = sin(p.x * 0.21 + uTempo * 0.9) + sin(p.y * 0.17 - uTempo * 0.7 + p.x * 0.05) + sin((p.x + p.y) * 0.33 + uTempo * 1.3) * 0.5;
        // luccichio: più forte verso ovest (dove tramonta il sole) e sulle creste
        vec3 versoCamera = normalize(cameraPosition - vMondo);
        float riflesso = pow(max(0.0, dot(reflect(-versoCamera, vec3(0.0, 1.0, 0.0)), normalize(vec3(-0.55, 0.32, 0.35)))), 24.0);
        float luccica = smoothstep(1.2, 2.3, onde) * riflesso;
        gl_FragColor.rgb *= 0.92 + onde * 0.035;
        gl_FragColor.rgb += vec3(1.0, 0.86, 0.66) * (riflesso * 0.35 + luccica * 0.8);`,
      );
  };
  return m;
}
