window.BH_FRAG = `
    precision highp float;
    uniform vec2 uView;
    uniform float uRed, uDark;
    uniform vec2 uRes; uniform float uT;
    uniform vec3 uCam, uFwd, uRight, uUp;
    uniform float uFov, uShift, uDoppler, uHL, uStepK;
    #define MAXSTEPS __STEPS__

    float hash13(vec3 p){ p = fract(p*0.1031); p += dot(p, p.zyx+31.32); return fract((p.x+p.y)*p.z); }
    float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*0.1031); p3 += dot(p3, p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
    float noise(vec2 p){
      vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
      return mix(mix(hash12(i), hash12(i+vec2(1,0)), f.x), mix(hash12(i+vec2(0,1)), hash12(i+vec2(1,1)), f.x), f.y);
    }
    float fbm(vec2 p){ float s=0.0, a=0.5; for(int i=0;i<4;i++){ s+=a*noise(p); p=p*2.03+vec2(1.7,9.2); a*=0.5; } return s; }

    vec3 stars(vec3 d, float scale, float thr){
      vec3 q = d*scale; vec3 id = floor(q); vec3 f = fract(q)-0.5;
      float hsh = hash13(id);
      if(hsh < thr) return vec3(0.0);
      vec3 off = vec3(hash13(id+1.3), hash13(id+7.1), hash13(id+3.7))-0.5;
      float dd = length(f - off*0.6);
      float b = smoothstep(0.12, 0.0, dd) * (hsh-thr)/(1.0-thr);
      vec3 tint = mix(vec3(1.0,0.8,0.6), vec3(0.7,0.85,1.0), hash13(id+5.0));
      return tint*b*3.0;
    }
    vec3 sky(vec3 d){
      vec3 col = stars(d, 90.0, 0.965) + stars(d, 220.0, 0.985)*0.6;
      vec3 n = normalize(vec3(0.35, 0.85, 0.4));
      float y = dot(d, n);
      float band = exp(-y*y*14.0);
      vec2 bp = vec2(d.x*4.0 + d.y*1.5, d.z*4.0) + vec2(y*6.0, -y*3.0);
      float neb = fbm(bp*1.6);
      float dust = smoothstep(0.45, 0.75, fbm(bp*3.0+4.0));
      col += band * mix(vec3(0.55,0.48,0.42), vec3(0.95,0.8,0.65), neb) * (0.10 + 0.32*neb) * (1.0 - 0.75*dust);
      if(uHL > 5.5){ // griglia sul cielo per vedere la lente gravitazionale
        float lon = atan(d.z, d.x)/3.14159*12.0, lat = asin(clamp(d.y,-1.0,1.0))/3.14159*12.0;
        vec2 g = abs(fract(vec2(lon,lat))-0.5);
        float l = smoothstep(0.05, 0.0, min(g.x,g.y));
        col += l*vec3(0.35,0.75,1.0)*0.7;
      }
      return col;
    }

    vec3 heat(float t){ // rampa "corpo nero" artistica
      t = clamp(t, 0.0, 2.2);
      vec3 c = mix(vec3(0.35,0.03,0.0), vec3(1.0,0.32,0.04), smoothstep(0.0,0.45,t));
      c = mix(c, vec3(1.0,0.72,0.35), smoothstep(0.45,0.9,t));
      c = mix(c, vec3(1.0,0.96,0.88), smoothstep(0.9,1.4,t));
      c = mix(c, vec3(0.75,0.85,1.0), smoothstep(1.4,2.2,t));
      return c;
    }

    vec4 disk(vec3 q, vec3 rd){
      float r = length(q.xz);
      if(r < 2.6 || r > 13.0) return vec4(0.0);
      float om = 1.4 / pow(r, 1.5);
      float a = -uT*om*2.2;
      float ca = cos(a), sa = sin(a);
      vec2 p = mat2(ca, -sa, sa, ca) * q.xz;
      float n = fbm(p*1.25) * 0.65 + fbm(vec2(r*3.2, 0.0) + p*0.35)*0.55;
      float streak = 0.55 + 0.45*sin(r*9.0 + n*6.0);
      float inner = smoothstep(2.6, 3.4, r);
      float outer = 1.0 - smoothstep(8.0, 13.0, r);
      float I = pow(3.0/r, 1.6) * inner * outer;

      float g = 1.0;
      if(uDoppler > 0.5){
        float beta = clamp(sqrt(0.5/(r-1.0)), 0.0, 0.7);
        vec3 vdir = normalize(vec3(-q.z, 0.0, q.x));
        float cosT = dot(vdir, -rd);
        float gam = 1.0/sqrt(1.0-beta*beta);
        float D = 1.0/(gam*(1.0 - beta*cosT));
        g = D * sqrt(1.0 - 1.0/r);
      }
      float temp = (0.55 + 0.9*pow(3.0/r, 0.9)) * g;
      vec3 c = heat(temp) * I * pow(g, 3.0) * (0.5 + 0.9*n*streak) * 2.4;
      if(uHL > 3.5 && uHL < 4.5) c *= 1.6;
      if(uHL > 2.5 && uHL < 3.5){ c += vec3(0.3,0.8,1.0) * smoothstep(0.35,0.0,abs(r-3.0)) * 2.0; }
      float al = clamp(I * (0.55 + 0.6*n) * 1.4, 0.0, 0.97);
      return vec4(c, al);
    }

    void main(){
      vec2 vUv = gl_FragCoord.xy / uView;
      vec2 uv = (vUv*2.0 - 1.0); uv.x *= uRes.x/uRes.y; uv.x -= uShift;
      vec3 rd = normalize(uFwd*uFov + uRight*uv.x + uUp*uv.y);
      vec3 p = uCam, v = rd;
      vec3 hv = cross(p, v); float h2 = dot(hv, hv);
      vec3 col = vec3(0.0); float tr = 1.0; bool hole = false; float minR = 100.0;
      for(int i=0;i<MAXSTEPS;i++){
        float r2 = dot(p,p);
        if(r2 < 1.0){ hole = true; break; }
        float r = sqrt(r2);
        minR = min(minR, r);
        float dt = clamp(uStepK*r, 0.02, 2.5);
        vec3 acc = -1.5*h2*p/(r2*r2*r);
        v += acc*dt;
        vec3 pn = p + v*dt;
        if(p.y*pn.y < 0.0){
          vec3 q = mix(p, pn, p.y/(p.y-pn.y));
          vec4 d = disk(q, normalize(v));
          col += tr*d.rgb*d.a; tr *= 1.0 - d.a;
          if(tr < 0.02) break;
        }
        p = pn;
        if(r2 > 2500.0 && dot(p, v) > 0.0) break;
      }
      if(!hole) col += tr*sky(normalize(v));
      else if(uHL > 0.5 && uHL < 1.5){ col += tr*vec3(0.9,0.15,0.05)*(0.10+0.06*sin(uT*3.0)); }
      if(uHL > 1.5 && uHL < 2.5){ col += vec3(0.3,0.8,1.0)*smoothstep(0.25,0.0,abs(minR-1.5))*tr*1.6; }
      // anello fotonico naturale
      col += vec3(1.0,0.75,0.45)*smoothstep(0.06,0.0,abs(minR-1.52))*0.35*tr;
      col = col/(1.0+col*0.55);       // tonemapping morbido
      col = pow(col, vec3(0.92));
      float vig = 1.0 - 0.35*dot(vUv-0.5, vUv-0.5)*2.0;
      col = mix(col, col*vec3(1.15,0.32,0.22), uRed);
      col *= (1.0 - uDark);
      gl_FragColor = vec4(col*vig, 1.0);
    }`;
