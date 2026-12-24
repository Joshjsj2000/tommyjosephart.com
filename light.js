/* Relights a photo from the pointer with three.js. The plain photo shows first; this takes over once the page is idle.
   Works on full photos and on cut-out pieces with clear edges. On phones it waits for the first touch. */
export const light = (stage, { from = [.12, .8], to = [.74, .62], base = .42, relief = 1, gain = 1.75, area = stage } = {}) => {
  const start = async () => {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const img = stage.querySelector('img');
    if (!img.complete) await img.decode();
    const T = await import('./lib/three-relief.js');
    let r; try { r = new T.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'low-power' }); } catch { return; }
    r.setPixelRatio(Math.min(devicePixelRatio, 1.5)); r.setClearColor(0, 0);
    r.domElement.setAttribute('aria-hidden', 'true');
    const tex = await new T.TextureLoader().loadAsync(img.currentSrc);
    tex.minFilter = T.LinearFilter; tex.generateMipmaps = false;
    const u = { map: { value: tex }, light: { value: new T.Vector2(...from) }, box: { value: new T.Vector2(1, 1) }, size: { value: new T.Vector2(tex.image.width, tex.image.height) }, base: { value: base }, relief: { value: relief }, gain: { value: gain } };
    const mat = new T.ShaderMaterial({ uniforms: u, blending: 0, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `
      varying vec2 v; uniform sampler2D map; uniform vec2 light, box, size; uniform float base, relief, gain;
      vec2 fit(vec2 p){ float b=box.x/box.y, i=size.x/size.y; vec2 s = b>i ? vec2(1.,i/b) : vec2(b/i,1.); return (p-.5)*s+.5; }
      float h(vec2 p){ vec4 t=texture2D(map,p); return mix(.4, dot(t.rgb,vec3(.33)), t.a); }
      float soft(vec2 p, float d){ vec2 e=d/size; return (h(p)*2.+h(p+vec2(e.x,0.))+h(p-vec2(e.x,0.))+h(p+vec2(0.,e.y))+h(p-vec2(0.,e.y)))/6.; }
      void main(){
        vec2 p=fit(v), e=2.5/size, f=9./size;
        vec2 g=vec2(soft(p+vec2(e.x,0.),1.5)-soft(p-vec2(e.x,0.),1.5), soft(p+vec2(0.,e.y),1.5)-soft(p-vec2(0.,e.y),1.5))*3.2
              +vec2(soft(p+vec2(f.x,0.),6.)-soft(p-vec2(f.x,0.),6.), soft(p+vec2(0.,f.y),6.)-soft(p-vec2(0.,f.y),6.))*1.7;
        vec3 n=normalize(vec3(-g*relief,.55));
        vec3 l=vec3((light-v)*vec2(box.x/box.y,1.),.30); float d=length(l);
        float k=max(dot(n,l/d),0.), fall=1./(1.+1.1*d*d);
        vec4 t=texture2D(map,p);
        gl_FragColor=vec4(t.rgb*(base+gain*k*fall)*t.a,t.a);
      }` });
    const scene = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), mat));
    const at = { x: from[0], y: from[1] };
    const draw = () => { u.light.value.set(at.x, at.y); r.render(scene, cam); };
    const size = () => { r.setSize(stage.offsetWidth, stage.offsetHeight, false); u.box.value.set(stage.offsetWidth, stage.offsetHeight); draw(); };
    stage.append(r.domElement); size(); stage.classList.add('on');
    new ResizeObserver(size).observe(stage);
    let seen = true; new IntersectionObserver(es => { seen = es[0].isIntersecting; }).observe(stage);
    // Until someone moves the light, it crosses the wood once and settles.
    const sweep = gsap.to(at, { x: to[0], y: to[1], duration: 5, ease: 'sine.inOut', onUpdate: draw });
    const x = gsap.quickTo(at, 'x', { duration: .7, ease: 'power3', onUpdate: draw }), y = gsap.quickTo(at, 'y', { duration: .7, ease: 'power3' });
    area.addEventListener('pointermove', e => {
      if (!seen) return; sweep.kill();
      const b = stage.getBoundingClientRect(); x((e.clientX - b.left) / b.width); y(1 - (e.clientY - b.top) / b.height);
    }, { passive: true });
  };
  if (matchMedia('(pointer:coarse)').matches) addEventListener('pointerdown', start, { once: true, passive: true });
  else (window.requestIdleCallback || (f => setTimeout(f, 600)))(start);
};
