// A 2D rig over the transparent illustration. Deform just the feather fields;
// keep the beak, lens and hinge fixed in local coordinates.
const vertex = `#version 300 es
precision highp float;
in vec2 uv;
uniform vec3 flight;
out vec2 tex;
void main(){
  tex = uv;
  vec2 p = uv;
  float flap=flight.x, bank=flight.y, glide=flight.z;
  float fore=smoothstep(.04,.18,uv.x-.40) * (1.-smoothstep(.72,.86,uv.y+.48*(uv.x-.46)));
  float hind=(1.-smoothstep(.39,.55,uv.x)) * (1.-smoothstep(.27,.40,uv.y));
  float tip=1.-smoothstep(.0,.44,uv.y);
  p.y += fore * (.018+.16*tip) * flap + hind * tip * .108 * flap;
  p.x += (.09*fore-.085*hind)*tip*flap;
  p.y += bank*(uv.x-.44)*.043;
  p.x += glide*.054*smoothstep(.58,1.,uv.y);
  gl_Position=vec4((p.x-.5)*1.58,(.5-p.y)*1.58,0.,1.);
}`;
const fragment = `#version 300 es
precision mediump float;
in vec2 tex;
uniform sampler2D bird;
uniform vec2 light;
out vec4 outColor;
void main(){
  vec4 c=texture(bird,tex);
  float sweep=1.-smoothstep(.0,.055,abs(tex.x+.39*tex.y-light.x));
  float radius=distance(tex,vec2(.44,.49));
  float flare=(1.-smoothstep(.01,.08,radius))*light.y;
  c.rgb+=c.a*(sweep*vec3(.16,.19,.23)+flare*vec3(.12,.76,.98));
  outColor=c;
}`;

function prepare(gl: WebGL2RenderingContext, image: HTMLImageElement) {
  const prog = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(prog, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return;
  }
  gl.useProgram(prog);
  const buffer = gl.createBuffer();
  const segments = 46,
    coords = [];
  for (let y = 0; y < segments; y++)
    for (let x = 0; x < segments; x++) {
      for (const [i, j] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 0],
        [0, 1],
        [1, 1],
      ])
        coords.push((x + i) / segments, (y + j) / segments);
    }
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(coords), gl.STATIC_DRAW);
  const uv = gl.getAttribLocation(prog, "uv");
  gl.enableVertexAttribArray(uv);
  gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 0, 0);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR,
  );
  const flight = gl.getUniformLocation(prog, "flight");
  const light = gl.getUniformLocation(prog, "light");
  return {
    draw(t: number, bank: number, burst: number) {
      const beat = Math.sin(t * 7.6 + Math.sin(t * 2.7) * 1.8);
      gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform3f(
        flight,
        0.23 + beat * 0.38 + burst * 0.18,
        bank,
        Math.sin(t * 2.1),
      );
      gl.uniform2f(
        light,
        ((t * 0.49) % 2.88) - 0.45,
        0.2 + burst + 0.12 * beat,
      );
      gl.drawArrays(gl.TRIANGLES, 0, coords.length / 2);
    },
    release() {
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.useProgram(null);
      gl.deleteProgram(prog);
    },
  };
}

export function plumage(root: HTMLElement, redraw: () => void) {
  const canvas = root.querySelector("canvas")!,
    image = root.querySelector("img")!;
  let rig: ReturnType<typeof prepare>,
    lost = false,
    loading = false;
  const fallback = () => {
    canvas.hidden = true;
    image.style.opacity = "";
  };
  const release = () => {
    rig?.release();
    rig = undefined;
    fallback();
  };
  const start = async () => {
    if (loading || rig || lost) return;
    loading = true;
    try {
      await image.decode();
      const gl = canvas.getContext("webgl2", {
        alpha: true,
        antialias: false,
        powerPreference: "low-power",
      });
      if (gl && !lost) {
        rig = prepare(gl, image);
        redraw();
      }
    } catch {
      fallback();
    } finally {
      loading = false;
    }
  };
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    lost = true;
    release();
  });
  canvas.addEventListener("webglcontextrestored", () => {
    lost = false;
    void start();
  });
  window.addEventListener("pagehide", (e) => {
    if (!e.persisted) {
      lost = true;
      release();
    }
  });
  new ResizeObserver(([entry]) => {
    const w = Math.min(
      1060,
      Math.round(
        entry.contentRect.width * 1.27 * Math.min(1.6, devicePixelRatio),
      ),
    );
    if (w > 0) canvas.width = canvas.height = w;
    redraw();
  }).observe(root);
  return {
    start,
    draw(t: number, bank: number, burst: number) {
      if (!rig) return;
      rig.draw(t, bank, burst);
      if (canvas.hidden) {
        canvas.hidden = false;
        image.style.opacity = "0";
      }
    },
  };
}
