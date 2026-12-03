type WaveFrame = {
  seconds: number;
  dark: boolean;
  horizon: number;
  dna: number;
  lift: number;
};

const vertexSource = `
attribute vec2 aPosition;
varying vec2 vUv;

void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const fragmentSource = `
precision highp float;

varying vec2 vUv;
uniform vec2 uSize;
uniform float uTime;
uniform float uDark;
uniform vec2 uForm;
uniform float uLift;

const float TAU = 6.2831853;

vec4 ink(vec3 color, float opacity) {
  return vec4(color * opacity, opacity);
}

vec4 over(vec4 top, vec4 bottom) {
  return top + bottom * (1.0 - top.a);
}

float gaussian(float distance, float radius) {
  float scaled = distance / radius;
  return exp(-scaled * scaled);
}

float hash(float x) {
  x = fract(x * 0.1031);
  x *= x + 33.33;
  return fract(x * (x + x));
}

float noise(float x) {
  float fraction = fract(x);
  return mix(hash(floor(x)), hash(floor(x) + 1.0),
    fraction * fraction * (3.0 - 2.0 * fraction));
}

vec4 ribbon(float distance, float x, float phase, float strength) {
  if (strength <= 0.0 || abs(distance) > 92.0) return vec4(0.0);

  vec3 blue = mix(vec3(0.10, 0.36, 0.76), vec3(0.24, 0.65, 1.0), uDark);
  vec3 amber = mix(vec3(0.76, 0.28, 0.14), vec3(1.0, 0.37, 0.16), uDark);
  vec3 core = mix(vec3(0.13, 0.27, 0.49), vec3(0.87, 0.94, 1.0), uDark);

  float current = 0.32 + 0.68 * pow(0.5 + 0.5 * sin(x * TAU * 2.2 - phase), 2.0);
  float haze = gaussian(distance - 4.0, 19.0) * 0.12;
  float grain = noise(x * uSize.x * 0.10 + uTime * 3.0)
    * noise(x * uSize.x * 0.29 - uTime * 4.0);
  float wake = smoothstep(-1.0, 7.0, distance)
    * gaussian(distance, 15.0 + 41.0 * grain)
    * (0.22 + 0.78 * grain) * 0.32;
  float blueEdge = gaussian(distance - 2.1, 2.5) * 0.64;
  float warmEdge = gaussian(distance + 1.6, 1.9) * 0.70;
  float filament = gaussian(distance, 0.95) * (0.52 + 0.36 * current);

  vec4 light = ink(blue, (haze + wake) * current * strength);
  light = over(ink(blue, blueEdge * current * strength), light);
  light = over(ink(amber, warmEdge * current * strength), light);
  return over(ink(core, filament * strength), light);
}

void main() {
  float x = vUv.x;
  float phase = uTime * 0.67;
  float waveFrequency = TAU * 1.27;
  float waveApex = 0.52 - 0.48 * sin(uTime * 0.29) / waveFrequency;
  float crest = cos((x - waveApex) * waveFrequency);
  // Follow the moving crest and ease the deformation to zero at each end.
  float waveResponse = smoothstep(0.0, waveApex, x) * (1.0 - smoothstep(waveApex, 1.0, x));
  float wave = 0.515 + 0.134 * crest + 0.024 * sin(x * TAU * 0.51 - uTime * 0.37)
    + uLift * waveResponse;

  float edge = 2.0 * (x - 0.5);
  float dome = 1.0 - edge * edge;
  float horizon = 0.345 + (0.273 + uLift) * dome;

  float dna = 0.515 + 0.026 * sin(x * TAU * 0.51 + uTime * 0.39) + uLift * dome;
  float braid = uForm.y * 0.111 * sin(x * TAU * 1.33 + uTime * 0.43);
  float middle = wave * (1.0 - uForm.x - uForm.y) + horizon * uForm.x + dna * uForm.y;
  float distance = (vUv.y - middle - braid) * uSize.y;
  float secondDistance = (vUv.y - middle + braid) * uSize.y;

  vec4 front = ribbon(distance, x, phase, mix(0.77, 0.97, uDark));
  vec4 rear = ribbon(secondDistance, x, phase + 1.1, uForm.y * 0.64);
  float tip = mix(-0.05, 1.09, smoothstep(0.0, 1.1, uTime));
  float reveal = smoothstep(-0.08, 0.04, tip - x);
  float edges = smoothstep(0.0, 0.025, x) * (1.0 - smoothstep(0.975, 1.0, x));

  gl_FragColor = over(front, rear) * reveal * edges;
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;

  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;

  gl.deleteShader(shader);
  return null;
}

export function createHeroWave(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: false,
    depth: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;

  const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  if (vertex && fragment && program) {
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
  }
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!program || !gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  const mesh = gl.createBuffer();
  if (!mesh) {
    gl.deleteProgram(program);
    return null;
  }

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, mesh);
  // One oversized triangle covers the viewport without an internal edge.
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "aPosition");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const size = gl.getUniformLocation(program, "uSize");
  const time = gl.getUniformLocation(program, "uTime");
  const dark = gl.getUniformLocation(program, "uDark");
  const form = gl.getUniformLocation(program, "uForm");
  const lift = gl.getUniformLocation(program, "uLift");

  return {
    resize(width: number, height: number) {
      // The soft glow needs less resolution than the HTML typography.
      const scale = Math.min(1.5, window.devicePixelRatio, Math.sqrt(640_000 / (width * height)));
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.uniform2f(size, width, height);
    },
    draw(frame: WaveFrame) {
      gl.uniform1f(time, frame.seconds);
      gl.uniform1f(dark, frame.dark ? 1 : 0);
      gl.uniform2f(form, frame.horizon, frame.dna);
      gl.uniform1f(lift, frame.lift);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteBuffer(mesh);
      gl.deleteProgram(program);
    },
  };
}
