// Alvarenga Ribeiro — monograma "AR" em 3D, em ouro escovado.
// Segue o mouse, gira quando a pessoa arrasta, dá uma volta completa no clique
// e se afasta conforme a página rola. Se o aparelho não tiver 3D, fica a logo desenhada (SVG).
import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const caixa = document.querySelector('.monograma');
const canvas = document.getElementById('gl-ar');
const dica = document.querySelector('.dica-3d');
const mobile = matchMedia('(max-width: 820px)').matches;
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (dica && matchMedia('(hover: none)').matches) dica.lastChild.textContent = 'Deslize ou toque para girar';

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) { throw e; } // sem WebGL: a logo em SVG continua aparecendo

renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.6 : 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.82;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.03).texture;

const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
camera.position.set(0, 0, 11);

// luzes: chave quente, recorte dourado por trás e um preenchimento frio bem fraco
scene.add(new THREE.AmbientLight('#fff3dd', 0.25));
const chave = new THREE.DirectionalLight('#fff2d8', 2.2); chave.position.set(4, 5, 6); scene.add(chave);
const recorte = new THREE.PointLight('#ffcf7a', 40, 30, 1.6); recorte.position.set(-4, 2.5, -3.5); scene.add(recorte);
const frio = new THREE.DirectionalLight('#9fb4c8', 0.5); frio.position.set(-6, -2, 4); scene.add(frio);

/* ---------- o monograma, extrudado do mesmo desenho da logo ---------- */
const D = 'M71.5961 0L0 158.703H8.56422L40.5672 87.0661H86.8768V78.4664L44.4082 78.4643L71.5569 17.6958L86.9172 36.6807L86.8347 18.8348L71.5961 0ZM140.798 85.4327C158.188 82.0308 183.295 71.5685 183.295 39.6398C183.295 4.75859 148.162 0.00123707 136.167 0.00123707H91.6242V158.702H108.41V8.5869H127.275C151.37 8.5869 165.649 14.7797 165.649 42.4438C165.649 70.7137 148.768 78.4672 121.273 78.4672L127.684 87.0656L185.643 158.702H200L140.799 85.4323L140.798 85.4327Z';
const svg = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 159"><path d="${D}"/></svg>`);
const formas = svg.paths.flatMap(p => SVGLoader.createShapes(p));
const geo = new THREE.ExtrudeGeometry(formas, {
  depth: 20, curveSegments: 28,
  bevelEnabled: true, bevelThickness: 2.6, bevelSize: 1.25, bevelOffset: 0, bevelSegments: 8,
});
geo.rotateX(Math.PI);     // o SVG tem o eixo Y para baixo
geo.center();
geo.scale(0.021, 0.021, 0.021);

// face da frente: ouro escovado; laterais: ouro polido mais escuro
const ouroFace = new THREE.MeshPhysicalMaterial({ color: '#C9973F', metalness: 1, roughness: 0.34, clearcoat: 0.35, clearcoatRoughness: 0.25, envMapIntensity: 0.85 });
const ouroLado = new THREE.MeshPhysicalMaterial({ color: '#9C7533', metalness: 1, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.15 });
const mono = new THREE.Mesh(geo, [ouroFace, ouroLado]);

const grupo = new THREE.Group();   // recebe intro, rolagem e giro
const inclina = new THREE.Group(); // recebe o "olhar" que segue o mouse
inclina.add(mono);
grupo.add(inclina);
scene.add(grupo);

/* ---------- aros finos em órbita (a "balança" girando) ---------- */
const aroMat = new THREE.MeshStandardMaterial({ color: '#C8A863', metalness: 1, roughness: 0.25, transparent: true, opacity: 0.85 });
const aro1 = new THREE.Mesh(new THREE.TorusGeometry(3.05, 0.012, 12, 220), aroMat);
const aro2 = new THREE.Mesh(new THREE.TorusGeometry(3.35, 0.007, 12, 220), aroMat.clone());
aro2.material.opacity = 0.45;
aro1.rotation.set(1.18, 0.18, 0); aro2.rotation.set(1.32, -0.42, 0.3);
const contas = new THREE.Group(); // duas pequenas esferas que correm nos aros
const conta = new THREE.Mesh(new THREE.SphereGeometry(0.055, 24, 16), new THREE.MeshStandardMaterial({ color: '#F1DDAA', metalness: 1, roughness: 0.15, emissive: '#5a4314', emissiveIntensity: 0.6 }));
const conta2 = conta.clone(); conta2.scale.setScalar(0.7);
aro1.add(conta); aro2.add(conta2);
grupo.add(aro1, aro2);

/* ---------- poeira dourada ---------- */
function brilho() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,245,215,1)'); r.addColorStop(0.3, 'rgba(230,200,130,.6)'); r.addColorStop(1, 'rgba(200,160,90,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const N = mobile ? 140 : 320;
const pos = new Float32Array(N * 3), fase = new Float32Array(N);
for (let i = 0; i < N; i++) {
  const r = 2.2 + Math.random() * 3.2, a = Math.random() * Math.PI * 2;
  pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = (Math.random() - 0.5) * 5; pos[i * 3 + 2] = Math.sin(a) * r - 1;
  fase[i] = Math.random() * 6.28;
}
const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
const poeira = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.07, map: brilho(), transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
scene.add(poeira);

/* ---------- sombra suave embaixo ---------- */
const sc = document.createElement('canvas'); sc.width = sc.height = 128;
const sg = sc.getContext('2d'); const sr = sg.createRadialGradient(64, 64, 0, 64, 64, 64);
sr.addColorStop(0, 'rgba(0,0,0,.55)'); sr.addColorStop(1, 'rgba(0,0,0,0)'); sg.fillStyle = sr; sg.fillRect(0, 0, 128, 128);
const sombra = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 1.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
sombra.position.set(0, -2.45, -0.3); sombra.rotation.x = -Math.PI / 2.4;
scene.add(sombra);

/* ---------- tamanho ---------- */
function ajustar() {
  const r = canvas.getBoundingClientRect();
  renderer.setSize(r.width, r.height, false);
  camera.aspect = r.width / r.height; camera.updateProjectionMatrix();
  camera.position.z = camera.aspect < 0.9 ? 13 : 11;
}
new ResizeObserver(ajustar).observe(canvas); ajustar();

/* ---------- interação ---------- */
const alvo = { x: 0, y: 0 }, olhar = { x: 0, y: 0 };
let giro = 0, vel = 0, arrastando = false, ultX = 0, moveu = 0, volta = null, usou = false;

function marcarUso() { if (!usou) { usou = true; dica && dica.classList.add('some'); } }

addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  const r = canvas.getBoundingClientRect();
  alvo.x = THREE.MathUtils.clamp(((e.clientX - (r.left + r.width / 2)) / innerWidth) * 2, -1, 1);
  alvo.y = THREE.MathUtils.clamp(((e.clientY - (r.top + r.height / 2)) / innerHeight) * 2, -1, 1);
}, { passive: true });

canvas.addEventListener('pointerdown', e => {
  e.preventDefault(); arrastando = true; ultX = e.clientX; moveu = 0; vel = 0;
  canvas.setPointerCapture(e.pointerId); canvas.classList.add('segurando');
});
canvas.addEventListener('pointermove', e => {
  if (!arrastando) return;
  const dx = e.clientX - ultX; ultX = e.clientX; moveu += Math.abs(dx);
  const d = dx * 0.012; giro += d; vel = d; volta = null;
  if (moveu > 4) marcarUso();
});
function soltar() {
  if (!arrastando) return;
  arrastando = false; canvas.classList.remove('segurando');
  if (moveu < 5) { volta = { de: giro, ate: giro + Math.PI * 2, t: 0 }; vel = 0; marcarUso(); } // clique = uma volta completa
}
canvas.addEventListener('pointerup', soltar);
canvas.addEventListener('pointercancel', soltar);
canvas.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); volta = { de: giro, ate: giro + Math.PI * 2, t: 0 }; marcarUso(); } });

/* ---------- só desenha quando a abertura está na tela ---------- */
let visivel = true;
new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }).observe(caixa);

/* ---------- animação ---------- */
const relogio = new THREE.Clock();
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeInOut = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
let inicio = calmo ? 1 : 0;
document.documentElement.classList.add('tem3d');

function quadro() {
  requestAnimationFrame(quadro);
  const dt = Math.min(relogio.getDelta(), 0.05), t = relogio.elapsedTime;
  if (!visivel) return;

  // entrada: a peça vem girando e ganha espessura
  if (inicio < 1) inicio = Math.min(1, inicio + dt / 2.4);
  const k = easeOut(inicio);
  mono.scale.set(0.85 + 0.15 * k, 0.85 + 0.15 * k, Math.max(0.02, k));
  aroMat.opacity = 0.85 * k; aro2.material.opacity = 0.45 * k;
  poeira.material.opacity = 0.7 * k;

  // giro: arraste com inércia, ou a volta completa do clique
  if (volta) {
    volta.t = Math.min(1, volta.t + dt / 1.4);
    giro = volta.de + (volta.ate - volta.de) * easeInOut(volta.t);
    if (volta.t >= 1) { volta = null; giro %= Math.PI * 2; }
  } else if (!arrastando) {
    vel *= Math.pow(0.04, dt); giro += vel;
    giro += (Math.round(giro / (Math.PI * 2)) * Math.PI * 2 - giro) * (Math.abs(vel) < 0.002 ? dt * 1.6 : 0); // volta a ficar de frente
  }

  // rolagem: a peça vira e se afasta
  const s = Math.min(scrollY / innerHeight, 1.2);
  grupo.rotation.y = (1 - k) * -1.4 + giro + s * 0.9;
  grupo.rotation.x = s * 0.25;
  grupo.position.y = Math.sin(t * 0.9) * 0.07 - s * 0.6;
  grupo.position.z = -s * 2.5;

  // olhar que segue o mouse (ou um balanço leve no celular)
  const ax = mobile ? Math.sin(t * 0.6) * 0.35 : alvo.x, ay = mobile ? Math.cos(t * 0.5) * 0.15 : alvo.y;
  olhar.x += (ax - olhar.x) * Math.min(1, dt * 4); olhar.y += (ay - olhar.y) * Math.min(1, dt * 4);
  inclina.rotation.y = olhar.x * 0.5; inclina.rotation.x = olhar.y * 0.32;

  // a luz de recorte passeia, fazendo o brilho correr pelo metal
  recorte.position.x = Math.sin(t * 0.5) * 5; recorte.position.y = 2 + Math.cos(t * 0.4) * 1.5;
  chave.position.x = 4 + olhar.x * 3;

  aro1.rotation.z = t * 0.18; aro2.rotation.z = -t * 0.12;
  conta.position.set(Math.cos(t * 0.9) * 3.05, Math.sin(t * 0.9) * 3.05, 0);
  conta2.position.set(Math.cos(-t * 0.7 + 2) * 3.35, Math.sin(-t * 0.7 + 2) * 3.35, 0);

  const p = pGeo.attributes.position.array;
  for (let i = 0; i < N; i++) { p[i * 3 + 1] += dt * 0.12; if (p[i * 3 + 1] > 2.6) p[i * 3 + 1] = -2.6; p[i * 3] += Math.sin(t + fase[i]) * dt * 0.03; }
  pGeo.attributes.position.needsUpdate = true;
  poeira.rotation.y = t * 0.03;

  sombra.material.opacity = 0.9 - s * 0.6;
  renderer.render(scene, camera);
}
quadro();
