/* The ribbed glass. Draws every <canvas data-glass> with one shader.
   Still for people who ask for less motion, paused when off screen, and every [data-motion] button pauses it. */
(() => {
  const FRAG = `precision highp float;uniform vec2 r;uniform float t;uniform float d;uniform vec2 m;
vec3 md(vec3 x){return x-floor(x*(1./289.))*289.;}vec2 md(vec2 x){return x-floor(x*(1./289.))*289.;}vec3 pm(vec3 x){return md(((x*34.)+1.)*x);}
float sn(vec2 v){const vec4 C=vec4(.211324865405187,.366025403784439,-.577350269189626,.024390243902439);vec2 i=floor(v+dot(v,C.yy));vec2 x0=v-i+dot(i,C.xx);vec2 i1=(x0.x>x0.y)?vec2(1.,0.):vec2(0.,1.);vec4 x12=x0.xyxy+C.xxzz;x12.xy-=i1;i=md(i);vec3 p=pm(pm(i.y+vec3(0.,i1.y,1.))+i.x+vec3(0.,i1.x,1.));vec3 m=max(.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.);m=m*m;m=m*m;vec3 x=2.*fract(p*C.www)-1.;vec3 h=abs(x)-.5;vec3 ox=floor(x+.5);vec3 a0=x-ox;m*=1.79284291400159-.85373472095314*(a0*a0+h*h);vec3 g;g.x=a0.x*x0.x+h.x*x0.y;g.yz=a0.yz*x12.xz+h.yz*x12.yw;return 130.*dot(m,g);}
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float H,A,Y; /* picture height and shape; wide strips show a slice of a taller picture */
vec3 field(vec2 p){vec2 q=p+.16*vec2(sn(p*1.1+t*.05),sn(p*1.1+9.-t*.04))+(m-.5)*.10;
 vec3 c=mix(vec3(.055,.10,.16),vec3(.10,.24,.72),smoothstep(-.1,1.1,q.y+.25*sn(q*.9+3.)));
 c=mix(c,vec3(.67,.83,.93),smoothstep(.40,.22,length((q-vec2(A*.62,.70))*vec2(1.,.9))));
 c=mix(c,vec3(.93,.62,.68),smoothstep(.36,.12,length(q-vec2(A*.30,.36))));
 c=mix(c,vec3(.80,.86,.38),smoothstep(.20,.06,length(q-vec2(A*.86,.24))));
 return mix(c,vec3(.03,.07,.12),smoothstep(.34,.10,length(q-vec2(A*.95,.98))));}
void main(){A=r.x/r.y;H=r.y;Y=0.;if(A>1.9){A=1.75;H=r.x/A;Y=.30;}vec2 f=gl_FragCoord.xy;float w=clamp(r.x/d/19.,22.,46.)*d;float x=f.x/w,i=floor(x),u=fract(x)-.5;
 float s=(i+.5)*w+sin(u*3.14159)*w*2.6;vec2 p=vec2(s,f.y+u*u*w*1.1)/H+vec2(0.,Y);
 vec3 c;c.r=field(p+vec2(.006,0.)).r;c.g=field(p).g;c.b=field(p-vec2(.006,0.)).b;
 c*=1.-.42*smoothstep(.30,.5,abs(u));c+=.16*smoothstep(.10,0.,abs(u+.27))*(.35+c);c-=.05*smoothstep(0.,.5,u);c+=(hs(f/d)-.5)*.085;gl_FragColor=vec4(c,1.);}`;
  const buttons = document.querySelectorAll('[data-motion]');
  let on = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const label = () => buttons.forEach(b => { b.textContent = on ? 'Pause motion' : 'Play motion'; b.hidden = false; });
  buttons.forEach(b => b.onclick = () => { on = !on; label(); });
  let drawn = 0;
  document.querySelectorAll('canvas[data-glass]').forEach((cv, n) => {
    const gl = cv.getContext('webgl', { antialias: false });
    if (!gl) return;                                   // the CSS gradient behind the canvas stays visible
    const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
    const U = {}; for (const k of ['r', 't', 'd', 'm']) U[k] = gl.getUniformLocation(p, k);
    let t = +cv.dataset.glass || 20, last = 0, seen = n === 0, mx = .5, my = .5, sx = .5, sy = .5;
    const draw = () => { gl.uniform2f(U.r, cv.width, cv.height); gl.uniform1f(U.t, t); gl.uniform1f(U.d, cv.width / cv.clientWidth); gl.uniform2f(U.m, sx, sy); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    new ResizeObserver(() => { const d = Math.min(devicePixelRatio || 1, 2); cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; gl.viewport(0, 0, cv.width, cv.height); draw(); }).observe(cv);
    new IntersectionObserver(e => seen = e[0].isIntersecting).observe(cv);
    cv.parentElement.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width; my = 1 - (e.clientY - b.top) / b.height; });
    const loop = now => { requestAnimationFrame(loop); if (!on || !seen || now - last < 30) return; t += Math.min((now - last) / 1000, .1); last = now; sx += (mx - sx) * .05; sy += (my - sy) * .05; draw(); };
    requestAnimationFrame(loop); drawn++;
  });
  if (drawn) label();
})();
