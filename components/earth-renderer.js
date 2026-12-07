const TAU = 2 * Math.PI;
export const earthScale = 1.12;
export const tiltCos = Math.cos(0.12);
export const tiltSin = Math.sin(0.12);
export const toRadians = Math.PI / 180;

export function earthPoint(latitude, longitude) {
  const lat = latitude * toRadians;
  const lon = longitude * toRadians;
  return [Math.cos(lat) * Math.cos(lon), Math.sin(lat), -Math.cos(lat) * Math.sin(lon)];
}

export function projectPoint([x, y, z], cosine, sine) {
  const depth = -x * sine + z * cosine;
  return [x * cosine + z * sine, y * tiltCos - depth * tiltSin, y * tiltSin + depth * tiltCos];
}

const vertexShader = [
  "attribute vec2 position;",
  "varying vec2 point;",
  "void main() {",
  "  point = position;",
  "  gl_Position = vec4(position, 0.0, 1.0);",
  "}",
].join("\n");

const fragmentShader = [
  "precision highp float;",
  "uniform sampler2D surface;",
  "uniform float longitude;",
  "uniform vec2 tilt;",
  "uniform float scale;",
  "uniform float edge;",
  "uniform float repeatLongitude;",
  "varying vec2 point;",
  "const float pi = 3.141592653589793;",
  "void main() {",
  "  vec2 p = point * scale;",
  "  float r = dot(p, p);",
  "  if (r >= 1.0) discard;",
  "  float z = sqrt(1.0 - r);",
  "  float yLocal = clamp(p.y * tilt.x + z * tilt.y, -1.0, 1.0);",
  "  float zLocal = -p.y * tilt.y + z * tilt.x;",
  "  float u = 0.5 + atan(-zLocal, p.x) / (2.0 * pi) - longitude;",
  "  float v = 0.5 - asin(yLocal) / pi;",
  "  vec3 day = texture2D(surface, vec2(mix(fract(u), u, repeatLongitude), v)).rgb;",
  "  float sun = max(0.0, dot(vec3(p, z), normalize(vec3(-0.57, 0.42, 0.72))));",
  "  float rim = pow(1.0 - z, 2.8) * (0.16 + 0.65 * sun);",
  "  vec3 scatter = vec3(0.105, 0.29, 0.46) * rim;",
  "  float ocean = smoothstep(0.012, 0.09, day.b - max(day.r, day.g));",
  "  vec3 seaHaze = vec3(0.015, 0.045, 0.10) * ocean * (0.4 + 0.6 * sun);",
  "  vec3 color = day * (0.43 + 0.68 * sun) + scatter + seaHaze;",
  "  gl_FragColor = vec4(color, smoothstep(0.0, edge, 1.0 - r));",
  "}",
].join("\n");

function createShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    throw new Error("Globe shader compilation failed");
  }
  return shader;
}

function createWebGLRenderer(image) {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", {
    antialias: false,
    depth: false,
    powerPreference: "low-power",
    premultipliedAlpha: false,
  });
  if (!gl) return null;

  let vertex;
  let fragment;
  let program;
  let texture;
  let buffer;
  const dispose = () => {
    gl.deleteBuffer(buffer);
    gl.deleteTexture(texture);
    gl.deleteProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
  };
  try {
    vertex = createShader(gl, gl.VERTEX_SHADER, vertexShader);
    fragment = createShader(gl, gl.FRAGMENT_SHADER, fragmentShader);
    program = gl.createProgram();
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error("Globe program linking failed");
    }
    gl.useProgram(program);

    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    const repeatLongitude = [image.width, image.height].every((size) => (size & (size - 1)) === 0);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeatLongitude ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, repeatLongitude ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (repeatLongitude) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (gl.getError() !== gl.NO_ERROR) throw new Error("Globe texture upload failed");

    gl.uniform1i(gl.getUniformLocation(program, "surface"), 0);
    gl.uniform1f(gl.getUniformLocation(program, "scale"), earthScale);
    gl.uniform1f(gl.getUniformLocation(program, "repeatLongitude"), Number(repeatLongitude));
    gl.uniform2f(gl.getUniformLocation(program, "tilt"), tiltCos, tiltSin);
    const longitude = gl.getUniformLocation(program, "longitude");
    const edge = gl.getUniformLocation(program, "edge");

    return {
      canvas,
      frameInterval: 1000 / 60 - 1,
      resize(width) {
        const pixelRatio = Math.min(window.devicePixelRatio || 1, width < 480 ? 1.75 : 2);
        const size = Math.max(1, Math.min(1280, Math.round(width * pixelRatio)));
        canvas.width = canvas.height = size;
        gl.viewport(0, 0, size, size);
        gl.uniform1f(edge, 4 * earthScale / size);
      },
      draw(angle) {
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(longitude, angle / TAU);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      dispose,
    };
  } catch {
    dispose();
    return null;
  }
}

function createCanvasRenderer(image) {
  const canvas = document.createElement("canvas");
  const size = 400;
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return null;

  const sourceCanvas = document.createElement("canvas");
  const width = Math.min(1536, image.width);
  const height = Math.round(width * image.height / image.width);
  sourceCanvas.width = width;
  sourceCanvas.height = height;
  const sourceContext = sourceCanvas.getContext("2d", { willReadFrequently: true });
  if (!sourceContext) return null;
  sourceContext.drawImage(image, 0, 0, width, height);
  const source = sourceContext.getImageData(0, 0, width, height).data;
  const output = context.createImageData(size, size);
  const samples = [];
  const radius = size / (2 * earthScale);

  // I map the texture back onto the visible half of the sphere
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (x + 0.5 - size / 2) / radius;
      const ny = (size / 2 - y - 0.5) / radius;
      const distance = nx * nx + ny * ny;
      if (distance >= 1) continue;
      const nz = Math.sqrt(1 - distance);
      const localY = ny * tiltCos + nz * tiltSin;
      const localZ = -ny * tiltSin + nz * tiltCos;
      const u = (0.5 + Math.atan2(-localZ, nx) / TAU) * width;
      const v = 0.5 - Math.asin(Math.max(-1, Math.min(1, localY))) / Math.PI;
      const row = Math.min(height - 1, Math.floor(v * height)) * width;
      const light = 0.40 + 0.64 * Math.max(0, -0.54 * nx + 0.38 * ny + 0.74 * nz);
      const index = (y * size + x) * 4;
      samples.push({ index, row, u, light });
      output.data[index + 3] = Math.min(255, (1 - distance) * radius * 127.5);
    }
  }

  return {
    canvas,
    frameInterval: 1000 / 30 - 1,
    resize() {},
    draw(angle) {
      const offset = angle / TAU * width;
      for (const { index, row, u, light } of samples) {
        const column = (Math.floor(u - offset) + 2 * width) % width;
        const pixel = (row + column) * 4;
        output.data[index] = source[pixel] * light;
        output.data[index + 1] = source[pixel + 1] * light;
        output.data[index + 2] = source[pixel + 2] * light;
      }
      context.putImageData(output, 0, 0);
    },
    dispose() {},
  };
}

export function createEarthRenderer(image, preferWebGL = true) {
  return (preferWebGL && createWebGLRenderer(image)) || createCanvasRenderer(image);
}
