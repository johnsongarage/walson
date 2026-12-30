// 개멍 3D — 후처리: 밝은 곳이 번지고(블룸), 해에서 빛줄기가 퍼지고, 필름 같은 색으로 눌러 담는다
import { THREE } from './core.js?v=10';

export function createPost(renderer, opts = {}) {
  const gl = renderer.getContext(), hdr = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float'), TYPE = hdr ? THREE.HalfFloatType : THREE.UnsignedByteType;
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const quad = new THREE.Mesh(tri, null); quad.frustumCulled = false; const sc = new THREE.Scene(); sc.add(quad);
  const VS = 'varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const mk = (fs, uniforms) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false });
  const rt = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, Object.assign({ type: TYPE, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }, o));
  const LV = 5; let main = null, mips = [], W = 0, H = 0;
  const mBright = mk('varying vec2 vUv; uniform sampler2D t; uniform float thr; void main() { vec3 c = texture2D(t, vUv).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(thr, thr + 0.6, l), 1.0); }', { t: { value: null }, thr: { value: 1.0 } });
  const mDown = mk('varying vec2 vUv; uniform sampler2D t; uniform vec2 px; void main() { vec3 c = texture2D(t, vUv).rgb * 4.0; c += texture2D(t, vUv + px).rgb + texture2D(t, vUv - px).rgb + texture2D(t, vUv + vec2(px.x, -px.y)).rgb + texture2D(t, vUv + vec2(-px.x, px.y)).rgb; gl_FragColor = vec4(c / 8.0, 1.0); }', { t: { value: null }, px: { value: new THREE.Vector2() } });
  const mUp = mk('varying vec2 vUv; uniform sampler2D t, add; uniform vec2 px; void main() { vec3 c = texture2D(t, vUv + vec2(px.x, 0.0)).rgb + texture2D(t, vUv - vec2(px.x, 0.0)).rgb + texture2D(t, vUv + vec2(0.0, px.y)).rgb + texture2D(t, vUv - vec2(0.0, px.y)).rgb; c = c * 0.166 + (texture2D(t, vUv + px).rgb + texture2D(t, vUv - px).rgb + texture2D(t, vUv + vec2(px.x, -px.y)).rgb + texture2D(t, vUv + vec2(-px.x, px.y)).rgb) * 0.083; gl_FragColor = vec4(c + texture2D(add, vUv).rgb, 1.0); }', { t: { value: null }, add: { value: null }, px: { value: new THREE.Vector2() } });
  const mFinal = mk(`varying vec2 vUv; uniform sampler2D tScene, tBloom, tRay; uniform vec2 sunUv; uniform float bloom, rays, expo, sunVis, time, aspect; uniform vec3 rayCol;
    vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
    float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      vec3 c = texture2D(tScene, vUv).rgb; vec3 b = texture2D(tBloom, vUv).rgb; c += b * bloom;
      if (rays * sunVis > 0.001) { vec2 d = (sunUv - vUv); float dl = length(d * vec2(aspect, 1.0)); d *= 1.0 / 20.0 * 0.85; vec2 p = vUv + d * h(vUv + time); vec3 acc = vec3(0.0); float w = 1.0;
        for (int i = 0; i < 20; i++) { acc += texture2D(tRay, p).rgb * w; p += d; w *= 0.95; }
        c += acc / 20.0 * rayCol * rays * sunVis * smoothstep(1.3, 0.0, dl) * 2.2; }
      c *= expo; c = aces(c);
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l), c, 1.06);                         // 채도 조금
      c = mix(c, c * c * (3.0 - 2.0 * c), 0.22);                                                          // 살짝 대비
      c *= mix(vec3(1.0), vec3(1.03, 1.0, 0.95), 0.6);                                                    // 따뜻하게
      vec2 q = vUv - 0.5; c *= 1.0 - dot(q, q) * 0.55;                                                    // 가장자리 어둡게
      c = pow(c, vec3(1.0 / 2.2)) + (h(vUv * 800.0 + time) - 0.5) / 255.0;
      gl_FragColor = vec4(c, 1.0);
    }`, { tScene: { value: null }, tBloom: { value: null }, tRay: { value: null }, sunUv: { value: new THREE.Vector2(0.5, 0.5) }, bloom: { value: 0.55 }, rays: { value: 0.3 }, expo: { value: 1 }, sunVis: { value: 0 }, time: { value: 0 }, aspect: { value: 1 }, rayCol: { value: new THREE.Color('#fff0d0') } });
  function resize(w, h) {
    if (w === W && h === H) return; W = w; H = h; if (main) { main.dispose(); mips.forEach((m) => { m.d.dispose(); m.u.dispose(); }); }
    main = rt(w, h, { depthBuffer: true, samples: opts.samples == null ? 4 : opts.samples }); mips = [];
    let mw = Math.max(2, w >> 1), mh = Math.max(2, h >> 1); for (let i = 0; i < LV; i++) { mips.push({ d: rt(mw, mh), u: rt(mw, mh), w: mw, h: mh }); mw = Math.max(2, mw >> 1); mh = Math.max(2, mh >> 1); }
  }
  const pass = (m, target) => { quad.material = m; renderer.setRenderTarget(target); renderer.render(sc, cam); };
  const v = new THREE.Vector3();
  return { resize, uniforms: mFinal.uniforms, get target() { return main; },
    render(scene, camera, sunDir, time) {
      renderer.setRenderTarget(main); renderer.render(scene, camera);
      mBright.uniforms.t.value = main.texture; pass(mBright, mips[0].d);
      for (let i = 1; i < LV; i++) { mDown.uniforms.t.value = mips[i - 1].d.texture; mDown.uniforms.px.value.set(1 / mips[i - 1].w, 1 / mips[i - 1].h); pass(mDown, mips[i].d); }
      let prev = mips[LV - 1].d; for (let i = LV - 2; i >= 0; i--) { mUp.uniforms.t.value = prev.texture; mUp.uniforms.add.value = mips[i].d.texture; mUp.uniforms.px.value.set(1 / mips[i + 1].w, 1 / mips[i + 1].h); pass(mUp, mips[i].u); prev = mips[i].u; }
      // 해가 화면 어디에 있나(빛줄기의 중심) — 등 뒤에 있으면 끈다
      v.copy(camera.position).addScaledVector(sunDir, 1000).project(camera); const front = v.z < 1 ? 1 : 0; mFinal.uniforms.sunUv.value.set(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5);
      mFinal.uniforms.sunVis.value = front * Math.max(0, 1 - Math.max(0, Math.max(Math.abs(v.x), Math.abs(v.y)) - 1) * 1.2);
      mFinal.uniforms.tScene.value = main.texture; mFinal.uniforms.tBloom.value = mips[0].u.texture; mFinal.uniforms.tRay.value = mips[1].d.texture; mFinal.uniforms.time.value = time % 100; mFinal.uniforms.aspect.value = W / H;
      pass(mFinal, null);
    } };
}
