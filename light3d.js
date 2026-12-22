// The Baja light as a real 3D model. Built from his product photos: finned housing, figure-eight lens, four hex screws.
import * as THREE from './lib/three.module.min.js';

const R = .8, DX = .84;
const eight = (r, k = 1) => { // figure-eight outline: two circles joined by a smooth waist
  const a = 50 * Math.PI / 180, x = DX - r * Math.cos(a), y = r * Math.sin(a), w = y - x * Math.cos(a) / Math.sin(a), s = k == 1 ? new THREE.Shape() : new THREE.Path();
  s.absarc(DX, 0, r, -Math.PI + a, Math.PI - a, false); s.quadraticCurveTo(0, w, -x, y);
  s.absarc(-DX, 0, r, a, 2 * Math.PI - a, false); s.quadraticCurveTo(0, -w, x, -y); return s;
};
const roundRect = (w, h, r) => { const s = new THREE.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s; };
const radial = stops => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), G = g.createRadialGradient(128, 128, 0, 128, 128, 128); stops.forEach(([o, a]) => G.addColorStop(o, `rgba(255,255,255,${a})`)); g.fillStyle = G; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); };

export function createLight(canvas) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.15;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, .1, 100), rig = new THREE.Group(); scene.add(rig);

  // Studio reflections: soft boxes the metal can mirror
  const env = new THREE.Scene(), box = (w, h, x, y, z, c, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  env.background = new THREE.Color('#121019'); box(12, 5, 0, 9, 4, '#fff', 6); box(2.4, 10, -10, 1, 3, '#a583ff', 9); box(2.4, 10, 10, 0, 2, '#59e3d6', 5); box(9, 2, 0, -8, 3, '#7a68c4', 2); box(4, 4, 6, 5, -8, '#fff', 5);
  // Behind the camera: soft panel plus bright bars, so flat black faces get a sheen and the mirrors get streaks
  box(26, 9, 0, 5, 13, '#cfd0e6', .55); for (const [x, w, i] of [[-6.5, 1.1, 5], [-3.2, .5, 3], [-.6, 1.6, 6], [2.6, .45, 3], [5.4, 1.2, 5]]) box(w, 7, x, 1.5, 11, '#fff', i);
  const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(env, .03).texture; pm.dispose();
  const key = new THREE.DirectionalLight('#fff', 1.6), rim = new THREE.DirectionalLight('#7d4dff', 3); key.position.set(-3, 6, 5); rim.position.set(5, 3, -5); scene.add(key, rim);

  const metal = new THREE.MeshStandardMaterial({ color: '#34333c', metalness: .82, roughness: .44 }), gloss = new THREE.MeshStandardMaterial({ color: '#26252d', metalness: .85, roughness: .24 });
  const add = (g, m, x = 0, y = 0, z = 0, p = rig) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };
  const face = roundRect(4.3, 2.44, .36); face.holes.push(eight(R + .03, 0));
  add(new THREE.ExtrudeGeometry(face, { depth: .3, bevelThickness: .07, bevelSize: .07, bevelSegments: 5, curveSegments: 40 }), metal, 0, 0, -.1);
  const lip = eight(R + .1); lip.holes.push(eight(R + .01, 0));
  add(new THREE.ExtrudeGeometry(lip, { depth: .05, bevelThickness: .025, bevelSize: .02, bevelSegments: 3, curveSegments: 48 }), gloss, 0, 0, .27);
  add(new THREE.ExtrudeGeometry(roundRect(3.95, 2.1, .25), { depth: .75, bevelThickness: .05, bevelSize: .05, bevelSegments: 3 }), metal, 0, 0, -1.72);
  const shell = roundRect(4.12, 2.28, .3); shell.holes.push(eight(R + .06, 0));
  add(new THREE.ExtrudeGeometry(shell, { depth: .74, bevelThickness: .03, bevelSize: .03, bevelSegments: 2, curveSegments: 24 }), metal, 0, 0, -.94);
  // Heat-sink fins
  const fin = new THREE.Shape(); fin.moveTo(0, -1.02); fin.lineTo(0, 1.17); fin.lineTo(-1.45, 1.05); fin.quadraticCurveTo(-1.85, .95, -1.95, .5); fin.lineTo(-1.95, -.75); fin.quadraticCurveTo(-1.9, -.98, -1.6, -1.02);
  const finG = new THREE.ExtrudeGeometry(fin, { depth: .07, bevelThickness: .02, bevelSize: .02, bevelSegments: 2 }); finG.rotateY(-Math.PI / 2);
  finG.scale(1, 1, -1); { const p = finG.index; const n = finG.attributes.position.count; if (!p) { const a = finG.attributes.position.array, b = finG.attributes.normal.array; for (let i = 0; i < n; i += 3) for (const q of [a, b]) for (let k = 0; k < 3; k++) { const t = q[(i + 1) * 3 + k]; q[(i + 1) * 3 + k] = q[(i + 2) * 3 + k]; q[(i + 2) * 3 + k] = t; } } }
  finG.computeBoundingBox(); if (finG.boundingBox.max.z > .5) finG.translate(0, 0, -finG.boundingBox.max.z);
  const fins = new THREE.InstancedMesh(finG, metal, 12), M = new THREE.Matrix4(); for (let i = 0; i < 12; i++) fins.setMatrixAt(i, M.makeScale(1, 1, .82).setPosition(-1.88 + i * .345, 0, -.88)); rig.add(fins);
  // Screws
  const steel = new THREE.MeshStandardMaterial({ color: '#c9ccd4', metalness: 1, roughness: .22 }), cyl = new THREE.CylinderGeometry(.145, .16, .1, 28).rotateX(Math.PI / 2), hex = new THREE.CylinderGeometry(.075, .075, .03, 6).rotateX(Math.PI / 2), hole = new THREE.MeshStandardMaterial({ color: '#08080b', roughness: .8 });
  for (const x of [-1.83, 1.83]) for (const y of [-.93, .93]) { add(new THREE.CylinderGeometry(.2, .2, .02, 28).rotateX(Math.PI / 2), hole, x, y, .275); add(cyl, steel, x, y, .31); add(hex, hole, x, y, .355); }
  // Mirror bowls
  const ring = (n, seg) => { const q = []; for (let i = 0; i <= n; i++) { const r = .13 + i / n * (R - .11); q.push(new THREE.Vector2(r, -.78 + .8 * (r / R) ** 2)); } return new THREE.LatheGeometry(q, seg).rotateX(Math.PI / 2); };
  const smoothG = ring(26, 72), facetG = ring(9, 30), mirror = new THREE.MeshStandardMaterial({ color: '#eceef4', metalness: 1, roughness: .09, side: 2, envMapIntensity: 1.35 }), facet = mirror.clone(); facet.flatShading = true; facet.roughness = .16; const smooths = [], facets = [];
  const chip = new THREE.MeshStandardMaterial({ color: '#e8d27a', emissive: '#fff', emissiveIntensity: 0, roughness: .5 });
  const plate = eight(R + .02); plate.holes.push(new THREE.Path().absarc(DX, 0, R - .01, 0, Math.PI * 2), new THREE.Path().absarc(-DX, 0, R - .01, 0, Math.PI * 2));
  add(new THREE.ShapeGeometry(plate, 40), mirror, 0, 0, .02);
  for (const x of [-DX, DX]) { smooths.push(add(smoothG, mirror, x, 0, 0)); facets.push(add(facetG, facet, x, 0, 0)); add(new THREE.CylinderGeometry(.16, .16, .05, 24).rotateX(Math.PI / 2), hole, x, 0, -.79); add(new THREE.BoxGeometry(.19, .19, .04), chip, x, 0, -.74); }
  // Lens and light
  const lens = new THREE.MeshPhysicalMaterial({ color: '#fff', transparent: true, opacity: .12, roughness: .04, clearcoat: 1, envMapIntensity: 1.3, depthWrite: false, side: 2 });
  const lensM = add(new THREE.ShapeGeometry(eight(R + .02), 48), lens, 0, 0, .2); lensM.renderOrder = 2;
  const glowT = radial([[0, 1], [.12, .85], [.3, .32], [.6, .07], [1, 0]]), hotT = radial([[0, 1], [.25, .9], [.55, .42], [.85, .16], [1, .1]]);
  const addMat = (map, o = {}) => new THREE.MeshBasicMaterial({ map, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: 0, ...o });
  const hot = addMat(hotT); for (const x of [-DX, DX]) add(new THREE.CircleGeometry(R, 48), hot, x, 0, .23).renderOrder = 3;
  const flares = [-DX, DX].map(x => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, opacity: 0, toneMapped: false })); s.position.set(x, 0, .3); s.renderOrder = 6; rig.add(s); return s; });
  const streak = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, opacity: 0, toneMapped: false })); streak.position.z = .3; streak.renderOrder = 6; rig.add(streak);
  // Beams, seen when the light is turned to the side
  const beamM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: 2, uniforms: { c: { value: new THREE.Color('#fff') }, p: { value: 0 }, w: { value: 1 } }, vertexShader: 'uniform float w;varying vec3 n,v;varying float l;void main(){l=uv.y;vec4 m=modelViewMatrix*vec4(position.xy*mix(w,1.,l),position.z,1.);v=normalize(-m.xyz);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform vec3 c;uniform float p;varying vec3 n,v;varying float l;void main(){float f=pow(abs(dot(n,v)),1.6);gl_FragColor=vec4(c,1.)*f*pow(l,2.2)*p;}' });
  const beams = [-DX, DX].map(x => { const g = new THREE.CylinderGeometry(.76, .76, 1, 48, 12, true).rotateX(-Math.PI / 2).translate(0, 0, .5); const m = add(g, beamM, x, 0, .25); m.renderOrder = 5; return m; });
  // Cable
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.4, -.2, -2], [.4, -.3, -2.9], [-.4, -.7, -3.6], [-2.2, -.9, -3.8], [-4.5, -.3, -4.4], [-8, .6, -6]].map(p => new THREE.Vector3(...p))), 60, .11, 10), gloss);
  for (const x of [-.45, .45]) add(new THREE.BoxGeometry(.24, .5, .5), metal, x, -1.2, -1.7);

  const col = new THREE.Color('#fff'), want = new THREE.Color('#fff'), white = new THREE.Color('#fff'), tmp = new THREE.Vector3(), dir = new THREE.Vector3();
  let clear = 1, wide = 1, wideNow = 1, power = 0;
  const api = {
    yaw: Math.PI, pitch: 0, bob: 0,
    set(hex, isClear, isWide) { want.set(hex); clear = isClear ? 1 : 0; wide = isWide ? 1 : 0; },
    size(w, h, cx, cy, target, dpr) { // centre of the model in canvas pixels, and how wide it should look
      gl.setPixelRatio(dpr); gl.setSize(w, h, false); cam.aspect = w / h; cam.position.z = h * 4.5 / (2 * Math.tan(cam.fov * Math.PI / 360) * target);
      cam.setViewOffset(w, h, w / 2 - cx, h / 2 - cy, w, h); cam.updateProjectionMatrix();
    },
    render(p, dt = 1) {
      power = p; col.lerp(want, Math.min(1, dt * 7)); wideNow += (wide - wideNow) * Math.min(1, dt * 6);
      rig.rotation.set(api.pitch, api.yaw, 0); rig.position.y = api.bob; rig.updateMatrixWorld();
      dir.set(0, 0, 1).applyEuler(rig.rotation); tmp.copy(cam.position).normalize(); const f = Math.max(0, dir.dot(tmp)), face = f ** 5;
      lens.color.copy(col); lens.opacity += ((clear ? .05 : .52) - lens.opacity) * Math.min(1, dt * 7); mirror.color.copy(col).lerp(white, clear ? 1 : .3); facet.color.copy(mirror.color); smooths.forEach(m => m.visible = wideNow < .5); facets.forEach(m => m.visible = wideNow >= .5);
      chip.emissiveIntensity = p * 6; chip.emissive.copy(col).lerp(white, .5);
      hot.color.copy(col).lerp(white, .25); hot.opacity = p * (.4 + .6 * f);
      flares.forEach(s => { s.material.color.copy(col).lerp(white, .15); s.material.opacity = p * face * .95; s.scale.setScalar((2.9 + wideNow * 1.1) * (.4 + .6 * face)); });
      streak.material.color.copy(col); streak.material.opacity = p * face * .5; streak.scale.set(15, .32, 1);
      beamM.uniforms.c.value.copy(col); beamM.uniforms.p.value = p * .6 * (1 - f ** 3) * Math.min(1, f * 3 + .35); beamM.uniforms.w.value = 1.9 + wideNow * 2.6; beams.forEach(b => b.scale.set(1, 1, 11 - wideNow * 2.5));
      gl.render(scene, cam); return f;
    }
  };
  return api;
}
