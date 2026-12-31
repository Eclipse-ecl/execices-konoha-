/* Rendu WebGL : une illustration devient une scène vivante, en style manga.
   La peau respire, pâlit ou bleuit ; la plaie et le sang sont en aplats, cernés d'encre. */
(function () {
  'use strict';
  const KZ = window.KZ, D = KZ.D;

  const SOMMET = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const BRUIT = `
  float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float bruit(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*bruit(p);p=p*2.03+7.1;a*=.5;}return s;}`;

  /* photo + plaie + sang */
  const PEAU = `precision highp float;
  uniform sampler2D uPhoto,uPlaie,uSang;uniform mat3 uInv;uniform vec2 uTaille,uCentre,uLampe,uMain;
  uniform float uT,uSouffle,uPale,uCyan,uCyanX,uNoir,uRouge,uH,uVacille,uDent;uniform vec2 uDentC;` + BRUIT + `
  void main(){
    vec2 px=vec2(gl_FragCoord.x,uH-gl_FragCoord.y);vec2 w=(uInv*vec3(px,1.)).xy;
    vec2 d=(w-uCentre)/uTaille.y;w+=(w-uCentre)*-uSouffle*exp(-dot(d,d)*7.);
    vec2 dq=(w-uDentC)/210.;float creux=exp(-dot(dq,dq))*abs(uDent);w+=(w-uDentC)*uDent*exp(-dot(dq,dq)*.8);
    vec2 uv=w/uTaille;vec3 c=texture2D(uPhoto,clamp(uv,.001,.999)).rgb;
    float lum=dot(c,vec3(.3,.59,.11));float peau=smoothstep(.02,.12,c.r-c.b);
    c=mix(c,vec3(lum)*vec3(1.,.97,1.02)*1.08,peau*uPale*.75);
    float zone=smoothstep(uCyanX-.06,uCyanX+.06,uv.x);
    c=mix(c,lum*vec3(.86,.72,1.12),peau*uCyan*zone*.85);
    if(uDent>.001)c=mix(c,c*vec3(.8,.6,.55),step(.13,creux)*peau*(dq.y>-.1?1.:.55));
    vec2 e=vec2(2.6)/uTaille;
    vec4 pl=texture2D(uPlaie,uv);
    float bleu=pl.g+(fbm(w*.022)-.5)*.35;c=mix(c,c*vec3(.86,.6,.66),step(.3,bleu)*step(.02,pl.g));c=mix(c,c*vec3(.74,.55,.72),step(.62,bleu)*step(.02,pl.g));
    float o=pl.r;vec2 go=vec2(texture2D(uPlaie,uv+vec2(e.x,0)).r-texture2D(uPlaie,uv-vec2(e.x,0)).r,texture2D(uPlaie,uv+vec2(0,e.y)).r-texture2D(uPlaie,uv-vec2(0,e.y)).r);
    vec2 L=normalize(uLampe-w);
    float n=(fbm(w*.05+uT*.06)-.5)*.05,on=o+(bruit(w*.07)-.5)*.07;
    float lm=lum>.42?1.:lum>.2?.82:.62;
    vec3 encre=vec3(.085,.03,.055);
    c=mix(c,c*vec3(1.02,.66,.62),step(.07,on)*.8);
    vec3 fond=on>.8?vec3(.2,.02,.05):on>.55?vec3(.42,.04,.08):vec3(.7,.13,.15);
    fond=mix(fond,vec3(.93,.42,.38),step(.7,fbm(w*vec2(.035,.13)))*step(on,.8)*.6);
    c=mix(c,fond*lm,smoothstep(.33,.36,on));
    float bord=smoothstep(.26,.3,on)*(1.-smoothstep(.36,.4,on));c=mix(c,encre,bord);
    if(dot(normalize(go+1e-4),-L)>.35)c=mix(c,vec3(1.,.82,.74)*lm,smoothstep(.17,.2,on)*(1.-smoothstep(.23,.26,on))*.8);
    float h=texture2D(uSang,uv).r;
    if(h>.03){
      float hx=texture2D(uSang,uv+vec2(e.x,0)).r-texture2D(uSang,uv-vec2(e.x,0)).r,hy=texture2D(uSang,uv+vec2(0,e.y)).r-texture2D(uSang,uv-vec2(0,e.y)).r;
      float k=h+n;vec2 g=vec2(hx,hy);float pente=length(g),vers=dot(normalize(g+1e-5),-L);
      float al=smoothstep(.17,.19,k);
      vec3 s=k>.62?vec3(.46,.02,.06):vec3(.72,.05,.09);
      if(vers<-.15&&k<.5)s=vec3(.4,.015,.05);
      s*=lm;
      float reflet=smoothstep(.29,.32,k)*(1.-smoothstep(.4,.44,k))*step(.55,vers)*step(.35,bruit(w*.045+3.));
      s=mix(s,vec3(.95,.36,.36)*lm,reflet*step(.02,pente));
      c=mix(c,c*vec3(.62,.5,.6),smoothstep(.05,.13,h)*(1.-al)*step(vers,.1)*.8);
      c=mix(c,s,al);
      c=mix(c,encre,al*(1.-smoothstep(.215,.24,k))*.92);
    }
    vec2 v=(px-vec2(0.));float vac=1.+uVacille;c*=vac;
    if(uNoir>.001){float r=length(w-uMain)/uTaille.y;float g=exp(-r*r*34.);vec3 nuit=c*.055+vec3(.004,.004,.012);vec3 cha=c*vec3(.55,1.15,.82)*1.15*g+vec3(.01,.06,.035)*g;c=mix(c,nuit+cha,uNoir);}
    c+=vec3(.35,.0,.02)*uRouge*(.25+.75*lum);
    c+=(h21(px+fract(uT)*91.)-.5)*.012;
    gl_FragColor=vec4(c,1.);
  }`;

  /* intérieur de la gorge : tunnel parcouru par lancer de rayon */
  const GORGE = `precision highp float;
  uniform sampler2D uPhoto;uniform vec2 uE;uniform float uT,uZ,uSerre,uRouge,uNoir,uGraine,uH;uniform vec2 uMain;` + BRUIT + `
  vec2 axe(float z){return vec2(sin(z*.55+uGraine)*.34+sin(z*1.13+uGraine*2.)*.13,cos(z*.47+uGraine*1.7)*.26+sin(z*.91+uGraine)*.12);}
  float ray(float z,float a){float an=.5+.5*cos(z*3.14159);float r=1.02-.2*pow(an,6.)+.05*sin(a*3.+z*1.3)+.03*sin(a*5.-z*2.);
    return r*(1.-uSerre*(.4+.08*sin(z*2.-uT*7.)));}
  vec3 mur(float a,float z,vec2 dir){float m=abs(fract(z*.32)*2.-1.);vec2 u=.5+dir*(.2+.27*m);return texture2D(uPhoto,u).rgb;}
  float relief(float a,float z){return fbm(vec2(a*2.2,z*3.))*.55+fbm(vec2(a*7.,z*9.)+3.)*.25+.22*bruit(vec2(a*16.,z*20.));}
  void main(){
    vec2 q=(gl_FragCoord.xy-.5*uE)/min(uE.x,uE.y)*2.;
    vec2 c0=axe(uZ);vec3 ro=vec3(c0*.9,uZ),rd=normalize(vec3(q*.78,1.));
    float t=.02;vec3 p=ro;float R=1.,dd=0.;
    for(int i=0;i<64;i++){p=ro+rd*t;vec2 k=p.xy-axe(p.z);float a=atan(k.y,k.x);R=ray(p.z,a);dd=R-length(k);if(dd<.004||t>13.)break;t+=max(.012,dd*.52);}
    vec2 k=p.xy-axe(p.z);float a=atan(k.y,k.x);vec2 dir=k/max(length(k),.001);float z=p.z;
    float e=.02,r0=relief(a,z),ra=relief(a+e,z),rz=relief(a,z+e);
    float dz=(ray(z+.03,a)-ray(z-.03,a))/.06;
    vec3 N=normalize(vec3(-dir,dz));vec3 T=vec3(-dir.y,dir.x,0.);N=normalize(N-T*(ra-r0)/e*.09-vec3(0,0,1)*(rz-r0)/e*.09);
    vec3 col=mur(a,z,dir);float l=dot(col,vec3(.33));col=mix(vec3(l),col,1.25);
    col=mix(col,vec3(.72,.2,.2),.28)*(.75+.5*r0);
    float vein=smoothstep(.47,.5,fbm(vec2(a*3.+fbm(vec2(z*2.,a))*1.4,z*1.4)))*(1.-smoothstep(.5,.545,fbm(vec2(a*3.+fbm(vec2(z*2.,a))*1.4,z*1.4))));
    col=mix(col,vec3(.5,.05,.08),vein*.45);
    vec3 V=-rd;float dif=max(0.,dot(N,V));float att=1./(1.+t*t*.16);float li=(dif*.9+.14)*att;
    float pal=li>.52?1.12:li>.3?.84:li>.15?.55:li>.07?.3:.13;
    vec3 ton=pal>1.?vec3(.96,.46,.44):pal>.8?vec3(.82,.25,.29):pal>.5?vec3(.6,.13,.2):pal>.25?vec3(.34,.06,.13):vec3(.13,.02,.06);
    vec3 o=mix(ton,ton*(.55+col*1.05),.45);
    float pli=pow(.5+.5*cos(z*3.14159),22.);o=mix(o,vec3(.16,.02,.07),smoothstep(.55,.75,pli)*step(t,6.)*.85);
    float sp=pow(dif,30.)*att*(.5+r0);o=mix(o,vec3(1.,.9,.86),smoothstep(.3,.33,sp)*step(.4,bruit(vec2(a*9.,z*6.))));
    o*=mix(vec3(1.),vec3(.72,.62,.95),uSerre*.45);
    o=mix(o,vec3(.02,.004,.01),smoothstep(5.,12.,t));
    float vg=dot(q,q);o*=1.-.16*vg;
    if(uNoir>.001){vec2 m=(uMain-.5*uE)/min(uE.x,uE.y)*2.;float g=exp(-dot(q-m,q-m)*3.2);o=mix(o,o*.05+o*vec3(.5,1.1,.78)*g,uNoir);}
    o+=vec3(.4,0.,.02)*uRouge*(.3+l);o+=(h21(gl_FragCoord.xy+fract(uT)*37.)-.5)*.024;
    gl_FragColor=vec4(pow(o,vec3(.95)),1.);
  }`;

  class Rendu {
    constructor(toile) {
      this.toile = toile; const o = { alpha: false, antialias: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' };
      const gl = (this.gl = toile.getContext('webgl', o) || toile.getContext('experimental-webgl', o)); if (!gl) throw new Error('webgl');
      this.tex = {}; this.prog = {}; this.tampon();
      toile.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.perdu = true; });
      toile.addEventListener('webglcontextrestored', () => { this.perdu = false; this.prog = {}; this.tex = {}; this.tampon(); });
    }
    tampon() { const gl = this.gl, b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); }
    programme(nom) {
      if (this.prog[nom]) return this.prog[nom];
      const gl = this.gl, mk = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(nom + ' : ' + gl.getShaderInfoLog(x)); return x; };
      const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, SOMMET)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, nom === 'gorge' ? GORGE : PEAU)); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      return (this.prog[nom] = { p, u: {} });
    }
    lieu(P, n) { return n in P.u ? P.u[n] : (P.u[n] = this.gl.getUniformLocation(P.p, n)); }
    /* envoie une image ou une toile à la carte graphique ; "frais" force la mise à jour */
    texture(cle, src, unite, frais) {
      const gl = this.gl; let t = this.tex[cle]; gl.activeTexture(gl.TEXTURE0 + unite);
      if (!t || t.src !== src || frais) {
        if (!t) { t = this.tex[cle] = { t: gl.createTexture() }; gl.bindTexture(gl.TEXTURE_2D, t.t); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); }
        gl.bindTexture(gl.TEXTURE_2D, t.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); t.src = src;
      } else gl.bindTexture(gl.TEXTURE_2D, t.t);
      return unite;
    }
    peindre(nom, tex, unis) {
      const gl = this.gl; if (this.perdu) return; const P = this.programme(nom); gl.useProgram(P.p); gl.viewport(0, 0, this.toile.width, this.toile.height);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      let i = 0; for (const k in tex) { gl.uniform1i(this.lieu(P, k), this.texture(tex[k].cle, tex[k].src, i, tex[k].frais)); i++; }
      for (const k in unis) { const v = unis[k], l = this.lieu(P, k); if (l == null) continue; if (typeof v === 'number') gl.uniform1f(l, v); else if (v.length === 2) gl.uniform2f(l, v[0], v[1]); else gl.uniformMatrix3fv(l, false, v); }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }
  KZ.Rendu = Rendu;

  /* ---------- nappe de sang ---------- 
     Une toile en niveaux de gris : clair = épais. Les gouttes y laissent leur trace, la compresse l'essuie. */
  class Sang {
    constructor(w, h, ech) { this.e = ech || 0.5; this.c = document.createElement('canvas'); this.c.width = Math.round(w * this.e); this.c.height = Math.round(h * this.e); this.x = this.c.getContext('2d'); this.vider(); this.g = []; this.pente = [0.25, 1]; }
    vider() { this.x.globalCompositeOperation = 'source-over'; this.x.fillStyle = '#000'; this.x.fillRect(0, 0, this.c.width, this.c.height); this.sale = true; }
    tache(x, y, r, v) { const X = this.x, e = this.e; X.globalCompositeOperation = 'lighter'; const g = X.createRadialGradient(x * e, y * e, 0, x * e, y * e, r * e); g.addColorStop(0, `rgba(255,255,255,${v})`); g.addColorStop(0.55, `rgba(255,255,255,${v * 0.6})`); g.addColorStop(1, 'rgba(255,255,255,0)'); X.fillStyle = g; X.beginPath(); X.arc(x * e, y * e, r * e, 0, D.TAU); X.fill(); this.sale = true; }
    essuyer(x, y, r, v) { const X = this.x, e = this.e; X.globalCompositeOperation = 'destination-out'; X.globalCompositeOperation = 'source-over'; const g = X.createRadialGradient(x * e, y * e, 0, x * e, y * e, r * e); g.addColorStop(0, `rgba(0,0,0,${v})`); g.addColorStop(0.6, `rgba(0,0,0,${v * 0.7})`); g.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = g; X.beginPath(); X.arc(x * e, y * e, r * e, 0, D.TAU); X.fill(); this.sale = true; }
    /* jet : quelques gouttes projetées puis entraînées par la pente du corps */
    jaillir(x, y, force) { const n = 3 + Math.round(force * 7); for (let i = 0; i < n; i++) { const a = D.hasard(0, D.TAU), v = D.hasard(30, 190) * force; this.g.push({ x: x + D.hasard(-7, 7), y: y + D.hasard(-7, 7), vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: D.hasard(5, 15) * (0.6 + force * 0.6), v: 0.3, vie: D.hasard(0.5, 2.4) * (0.6 + force), libre: 0.1 + Math.random() * 0.12 }); } this.tache(x, y, 26 + 20 * force, 0.5); }
    perle(x, y, k) { this.g.push({ x: x + D.hasard(-10, 10), y, vx: 0, vy: 8, r: D.hasard(6, 11), v: 0.24, vie: D.hasard(1.4, 3.4) * k, libre: 0 }); }
    maj(dt) {
      for (let i = this.g.length - 1; i >= 0; i--) {
        const p = this.g[i]; p.vie -= dt; if (p.vie <= 0) { if (!(p.libre > 0)) { this.tache(p.x, p.y, p.r * 1.25, 0.6); this.tache(p.x, p.y + 2, p.r * 0.9, 0.3); } this.g.splice(i, 1); continue; }
        if (p.libre > 0) { p.libre -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.libre <= 0) { p.vx *= 0.06; p.vy = 0; this.tache(p.x, p.y, p.r, 0.55); } continue; }
        const f = 26 + p.r * 4.2; p.vx = D.mix(p.vx, this.pente[0] * f + Math.sin(p.y * 0.045 + p.r) * 11, dt * 4); p.vy = D.mix(p.vy, this.pente[1] * f, dt * 3); p.x += p.vx * dt; p.y += p.vy * dt; p.age = (p.age || 0) + dt; this.tache(p.x, p.y, p.r * (p.age < 0.12 ? 1.2 : 0.55 + 0.25 * Math.exp(-p.age * 2.5)), p.v * Math.min(1, dt * 30));
      }
      if (this.g.length > 160) this.g.splice(0, this.g.length - 160);
    }
  }
  KZ.Sang = Sang;
})();
