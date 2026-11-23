// Shader (GLSL) dei panni stesi tra un balcone e l'altro.
// Partiamo dal materiale Lambert di Three.js (luce e ombre già pronte) e aggiungiamo solo un pezzetto
// di codice al "vertex shader": i vertici in basso del panno ondeggiano col vento, quelli in alto restano
// attaccati al filo. Tutto succede nella scheda video, quindi anche mille panni non costano niente al processore.
import * as THREE from 'three';

export function panniVento(tempo: { value: number }): THREE.MeshLambertMaterial {
  const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uTempo = tempo;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTempo;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        // quanto è lontano dal filo: il panno è appeso con il bordo alto a y = 0 e scende fino a y = -1
        float giu = clamp(-position.y, 0.0, 1.0);
        // ogni panno ha una "fase" diversa, presa dalla sua posizione nel mondo
        float fase = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.61;
        float raffica = 0.6 + 0.4 * sin(uTempo * 0.35 + fase * 0.2);
        transformed.z += sin(uTempo * 2.3 + fase + giu * 1.7) * 0.11 * giu * giu * raffica;
        transformed.x += sin(uTempo * 3.1 + fase * 1.3) * 0.025 * giu;`,
      );
  };
  return m;
}
