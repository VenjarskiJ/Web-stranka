// This is an optical relief from one photograph, deliberately not a face reconstruction.
export function attachPortrait(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
) {
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    powerPreference: 'low-power',
    preserveDrawingBuffer: false,
  });
  if (!gl) return null;
  const vert = gl.createShader(gl.VERTEX_SHADER),
    frag = gl.createShader(gl.FRAGMENT_SHADER),
    program = gl.createProgram(),
    buffer = gl.createBuffer(),
    texture = gl.createTexture();
  const dispose = () => {
    gl.deleteTexture(texture);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    gl.deleteShader(vert);
    gl.deleteShader(frag);
  };
  if (!program || !buffer || !texture || !vert || !frag) {
    dispose();
    return null;
  }
  gl.shaderSource(
    vert,
    'attribute vec2 p; varying vec2 uv; void main(){ uv=p*.5+.5; gl_Position=vec4(p,0.,1.); }',
  );
  gl.shaderSource(
    frag,
    `precision mediump float;
    varying vec2 uv; uniform sampler2D photo; uniform vec2 aim, crop; uniform float gain, phase;
    void main(){
      vec2 st=(uv-.5)*crop+.5;
      vec3 base=texture2D(photo,st).rgb;
      float luminance=dot(base,vec3(.2126,.7152,.0722));
      float relief=(.38+.62*luminance)*smoothstep(.0,.32,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
      vec2 q=clamp(st+aim*.023*relief, .001, .999);
      vec3 c=texture2D(photo,q).rgb;
      float scan=max(0.,1.-abs(uv.y-phase)*15.);
      c+=gain*(.016*sin(uv.y*310.)+.09*scan*vec3(.28,.92,1.));
      gl_FragColor=vec4(c,1.);
    }`,
  );
  gl.compileShader(vert);
  gl.compileShader(frag);
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    dispose();
    return null;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const pos = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  for (const param of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, param, gl.CLAMP_TO_EDGE);
  for (const param of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D, param, gl.LINEAR);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  try {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
  } catch {
    dispose();
    return null;
  }
  const aim = gl.getUniformLocation(program, 'aim'),
    gain = gl.getUniformLocation(program, 'gain'),
    phase = gl.getUniformLocation(program, 'phase'),
    crop = gl.getUniformLocation(program, 'crop');
  return {
    dispose,
    draw(x: number, y: number, g: number, t: number) {
      const side = Math.min(
        384,
        Math.max(
          1,
          Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 1.5)),
        ),
      );
      if (canvas.width !== side || canvas.height !== side) {
        canvas.width = side;
        canvas.height = side;
      }
      gl.viewport(0, 0, side, side);
      const a = img.naturalWidth / img.naturalHeight;
      gl.uniform2f(crop, Math.min(1, 1 / a), Math.min(1, a));
      gl.uniform2f(aim, x, y);
      gl.uniform1f(gain, g);
      gl.uniform1f(phase, t);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
