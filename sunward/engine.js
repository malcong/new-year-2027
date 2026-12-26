// World space is 1000 units tall, with the origin at the middle of the top edge.
// A projected splat stores the two principal radii, rotation and linear radiance.
const splats = (() => {
  const buffer = new Float32Array(8 * 94000),
    panel = sheet(8, 8);
  let used = 0,
    gl,
    drawGL,
    sceneWidth,
    bottom,
    half;
  function init() {
    gl = panel.getContext('webgl2', {
      antialias: false,
      alpha: false,
      depth: false,
      preserveDrawingBuffer: false,
    });
    if (!gl) return;
    half = gl.getExtension('EXT_color_buffer_float');
    function program(vert, frag) {
      let p = gl.createProgram();
      for (let [kind, text] of [
        [gl.VERTEX_SHADER, vert],
        [gl.FRAGMENT_SHADER, frag],
      ]) {
        let s = gl.createShader(kind);
        gl.shaderSource(s, '#version 300 es\nprecision highp float;\n' + text);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
        gl.attachShader(p, s);
        gl.deleteShader(s);
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
      return p;
    }
    const p = program(
      `
 layout(location=0) in vec4 disk;
 layout(location=1) in vec4 signal;
 uniform vec2 scale;
 out vec2 uv;out vec3 color;
 void main(){
 uv=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;
 float a=signal.x;
 vec2 pos=disk.xy+mat2(cos(a),sin(a),-sin(a),cos(a))*(uv*disk.zw);
 gl_Position=vec4(pos*scale+vec2(0.,1.),0.,1.); color=signal.yzw;
 }`,
      `
 in vec2 uv;in vec3 color;out vec4 pixel;
 void main(){float d=dot(uv,uv);pixel=vec4(max(0.,exp(-4.8*d)-.0082)*color,1.);}
 `,
    );
    const post = program(
      `out vec2 uv;
 void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,0.,1.);}`,
      `
 in vec2 uv;uniform sampler2D tex;out vec4 o;
 // A soft shoulder protects ochre and red edges around hot gold sparks.
 vec3 aces(vec3 x) {
   return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);
 }
 void main(){
 vec3 c=textureLod(tex,uv,0.).rgb;
 vec3 bloom=textureLod(tex,uv,2.2).rgb*.24+textureLod(tex,uv,4.65).rgb*.34;
 c+=bloom*vec3(1.,.87,.74);
 o=vec4(mix(1.-exp(-1.15*c),aces(.66*c),.62),1.);
 }`,
    );
    let vao = gl.createVertexArray(),
      vbo = gl.createBuffer(),
      fbo = gl.createFramebuffer(),
      tex = gl.createTexture();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, buffer.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 2; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    for (let d of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, d, gl.CLAMP_TO_EDGE);
    let loc = gl.getUniformLocation(p, 'scale');
    drawGL = (w, h) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      if (panel.width !== w || panel.height !== h) {
        panel.width = w;
        panel.height = h;
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          half ? gl.RGBA16F : gl.RGBA8,
          w,
          h,
          0,
          gl.RGBA,
          half ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,
          null,
        );
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
          throw Error('framebuffer');
      }
      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.bindVertexArray(vao);
      gl.useProgram(p);
      gl.uniform2f(loc, 2 / sceneWidth, -0.002);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, buffer, 0, used);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, used / 8);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.disable(gl.BLEND);
      gl.bindVertexArray(null);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.useProgram(post);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      view.drawImage(panel, -sceneWidth / 2, 0, sceneWidth, 1000);
    };
  }
  try {
    init();
  } catch (e) {
    drawGL = null;
    console.warn(e);
  }
  panel.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    drawGL = null;
  });
  panel.addEventListener('webglcontextrestored', () => {
    panel.width = panel.height = 8;
    try {
      init();
    } catch {
      drawGL = null;
    }
  });
  // CPU renderer accumulates the same Gaussian footprints in a linear buffer.
  // Keep one pixel buffer across frames, avoiding per-sprite canvas draw calls.
  const layer = sheet(1, 1),
    ctx = layer.getContext('2d', { alpha: false });
  const power = Float32Array.from({ length: 256 }, (_, i) => max(0, exp((-4.8 * i) / 256) - 0.0082));
  const curve = Uint8Array.from({ length: 4096 }, (_, i) => {
    const v = i / 256, x = v * 0.78;
    const film = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
    return 255 * min(1, mix(1 - exp(-1.34 * v), film, 0.62));
  });
  let rgb, out;
  function cpu() {
    let h = Math.round(min(930, screenCanvas.height) * (0.65 + 0.35 * quality)),
      w = Math.round(h * sceneWidth * 0.001),
      s = h * 0.001;
    if (w !== layer.width || h !== layer.height) {
      layer.width = w;
      layer.height = h;
      out = ctx.createImageData(w, h);
      out.data.fill(255);
      rgb = new Float32Array(w * h * 3);
    }
    rgb.fill(0);
    for (let i = 0; i < used; i += 8) {
      let x = w * 0.5 + buffer[i] * s,
        y = buffer[i + 1] * s,
        rx = max(1.33, buffer[i + 2] * s),
        ry = max(1.26, buffer[i + 3] * s);
      let a = buffer[i + 4],
        cs = cos(a),
        sn = sin(a),
        xx = rx * rx,
        yy = ry * ry;
      let hw = sqrt(cs * cs * xx + sn * sn * yy),
        hh = sqrt(sn * sn * xx + cs * cs * yy);
      let A = 256 * ((cs * cs) / xx + (sn * sn) / yy),
        B = 512 * sn * cs * (1 / xx - 1 / yy),
        C = 256 * ((sn * sn) / xx + (cs * cs) / yy);
      let top = max(0, ceil(y - hh)),
        bottom = min(h - 1, floor(y + hh)),
        L = max(0, ceil(x - hw)),
        R = min(w - 1, floor(x + hw));
      let intensity = 256 * min(1, (buffer[i + 2] * buffer[i + 3] * s * s) / (rx * ry));
      let cr = buffer[i + 5] * intensity,
        cg = buffer[i + 6] * intensity,
        cb = buffer[i + 7] * intensity;
      for (let j = top; j <= bottom; j++) {
        let v = j - y,
          Y = C * v * v,
          X = B * v,
          ptr = (w * j + L) * 3;
        for (let k = L; k <= R; k++, ptr += 3) {
          let u = k - x,
            d = Y + u * (A * u + X);
          if (d >= 256) continue;
          let z = power[d | 0];
          rgb[ptr] += z * cr;
          rgb[ptr + 1] += z * cg;
          rgb[ptr + 2] += z * cb;
        }
      }
    }
    let pix = out.data;
    for (let i = 0, j = 0; i < rgb.length; i += 3, j += 4) {
      pix[j] = curve[min(4095, rgb[i] | 0)];
      pix[j + 1] = curve[min(4095, rgb[i + 1] | 0)];
      pix[j + 2] = curve[min(4095, rgb[i + 2] | 0)];
    }
    ctx.putImageData(out, 0, 0);
    view.drawImage(layer, -sceneWidth * 0.5, 0, sceneWidth, 1000);
  }
  return {
    begin(w, height = 810) {
      bottom = height;
      sceneWidth = w;
      used = 0;
    },
    get backend() {
      return drawGL && !gl.isContextLost() && tier !== 'eco' && !(tier === 'auto' && quality < 0.74)
        ? half
          ? 'HDR'
          : 'WebGL2'
        : 'Canvas';
    },
    add(x, y, rx, ry, angle, c, k) {
      if (k < 0.006 || used >= buffer.length || y > bottom + rx || y < -rx || abs(x) > sceneWidth / 2 + rx)
        return;
      buffer[used++] = x;
      buffer[used++] = y;
      buffer[used++] = rx;
      buffer[used++] = ry;
      buffer[used++] = angle;
      buffer[used++] = (c[0] * k) / 255;
      buffer[used++] = (c[1] * k) / 255;
      buffer[used++] = (c[2] * k) / 255;
    },
    flush() {
      if (!used) return;
      view.save();
      view.globalCompositeOperation = 'screen';
      let h = max(80, Math.round(screenCanvas.height * max(0.68, sqrt(quality))));
      if (this.backend !== 'Canvas') {
        try {
          drawGL(Math.round((sceneWidth * h) / 1000), h);
        } catch {
          drawGL = null;
          cpu();
        }
      } else cpu();
      view.restore();
    },
  };
})();
const dust = splats.add;
function world() {
  const s = screenCanvas.height / 1000;
  view.setTransform(s, 0, 0, s, screenCanvas.width / 2, 0);
}
