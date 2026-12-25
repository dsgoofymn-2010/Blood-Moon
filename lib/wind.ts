// The painting coordinates below use a common 1030-unit reference width.
// Animate in art space before CSS crops the scene for each viewport.
const motion = {
  summit: `
    float along = clamp((p.x - 788.) / 167., 0., 1.);
    float center = 148. + 46. * along;
    // Hold the knot still. A travelling fold reaches the two loose ends at different times.
    float phase = along * 8.8 - t * 3.05 + .55 * sin(t * 1.3) + (p.y - center) * .029;
    float lift = (4.9 * sin(phase) + 1.5 * sin(phase * 1.74 + t * .65)) * gust;
    offset.y = along * lift;
    offset.x = along * (cos(phase) - .65);
    light += .045 * along * cos(phase);
  `,
  torii: `
    // Two pine boughs extend left from the trunk. The smaller tips flex independently.
    float high = branch(p, vec2(960, -6), vec2(696, 64), 25.);
    float fork = branch(p, vec2(904, 26), vec2(816, 63), 10.);
    float low = branch(p, vec2(1016, 112), vec2(773, 208), 23.);
    float twig = branch(p, vec2(963, 157), vec2(878, 199), 11.);
    float sway = high * breeze(t, p.x) + fork * breeze(t + .35, p.x)
               + low * breeze(t + .67, p.x) + twig * breeze(t + .83, p.x);
    offset = vec2(.72, 2.35) * sway * gust;

    // Smaller trees on the misty ridges.
    float ridge = patchAt(p, 487., 237., 53., 15.) + patchAt(p, 550., 199., 32., 10.)
                + patchAt(p, 621., 260., 25., 9.) + patchAt(p, 590., 304., 30., 12.);
    offset.x += ridge * .55 * breeze(t, p.x);
  `,
  citadel: `
    float top = branch(p, vec2(1005, -4), vec2(833, 37), 27.);
    float hanging = branch(p, vec2(1030, 22), vec2(958, 113), 20.);
    float middle = branch(p, vec2(1030, 154), vec2(947, 219), 26.);
    float red = branch(p, vec2(989, 260), vec2(769, 298), 38.);
    float tip = branch(p, vec2(942, 291), vec2(850, 373), 18.);
    float edge = branch(p, vec2(1035, 245), vec2(994, 345), 23.);
    float sway = top * breeze(t, p.x) + hanging * breeze(t + .27, p.y)
               + middle * breeze(t + .48, p.x) + red * breeze(t + .8, p.x)
               + tip * breeze(t + 1., p.x) + edge * breeze(t + .55, p.y);
    offset = vec2(1.05, 2.2) * sway * gust;
    offset.x += .55 * sway * sin(.18 * p.x + .09 * p.y - 2.9 * t);

    float pines = patchAt(p, 400., 369., 42., 21.) + patchAt(p, 409., 269., 30., 16.)
                + patchAt(p, 444., 297., 24., 14.) + patchAt(p, 530., 204., 50., 15.)
                + patchAt(p, 719., 337., 52., 24.) + patchAt(p, 679., 359., 25., 13.)
                + patchAt(p, 659., 265., 30., 13.) + patchAt(p, 754., 213., 44., 22.);
    offset.x += pines * .85 * breeze(t, p.x);
  `,
};

export type Landscape = keyof typeof motion;

// Only draw the patches containing moving details over the original picture.
// Each rectangle includes a still margin around the deformation.
const patches = {
  summit: [[764, 100, 982, 245]],
  torii: [[675, 0, 1030, 240], [420, 176, 665, 328]],
  citadel: [[792, 0, 1030, 144], [740, 144, 1030, 398], [340, 170, 740, 409]],
} as const;

function vertexShader(scene: Landscape) {
  return `#version 300 es
    uniform float t;
    uniform float height;
    uniform int columns;
    uniform int rows;
    uniform vec4 bounds;
    out vec2 uv;
    out float light;

    float patchAt(vec2 p, float x, float y, float w, float h) {
      return 1. - smoothstep(.42, 1., length((p - vec2(x, y)) / vec2(w, h)));
    }
    float branch(vec2 p, vec2 root, vec2 tip, float radius) {
      vec2 axis = tip - root;
      float s = clamp(dot(p - root, axis) / dot(axis, axis), 0., 1.);
      float distanceToBranch = length(p - mix(root, tip, s));
      return smoothstep(0., 1., s) * (1. - smoothstep(.42 * radius, radius, distanceToBranch));
    }
    float breeze(float time, float x) {
      return sin(time * 1.45 + x * .017) + .24 * sin(time * 2.7 + x * .061);
    }

    void main() {
      // Each strip joins the previous row with two degenerate triangles.
      int stride = (columns + 2) * 2;
      int i = clamp(gl_VertexID % stride - 1, 0, stride - 3);
      int x = i / 2;
      int y = gl_VertexID / stride + i % 2;
      vec2 grid = vec2(x, y) / vec2(columns, rows);
      vec2 size = vec2(1030., height);
      vec2 p = mix(bounds.xy, bounds.zw, grid);
      uv = p / size;
      vec2 offset = vec2(0.);
      float gust = .82 + .18 * sin(t * .87);
      light = 1.;
      ${motion[scene]}
      // Keep the outermost pixels pinned to the frame.
      vec2 edgeDistance = min(p, size - p);
      offset *= smoothstep(vec2(0.), vec2(9.), edgeDistance);
      vec2 position = uv + offset / size;
      gl_Position = vec4(position * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
    }
  `;
}

const fragmentShader = `#version 300 es
  precision highp float;
  uniform sampler2D artwork;
  in vec2 uv;
  in float light;
  out vec4 color;
  void main() {
    vec4 pixel = texture(artwork, uv);
    color = vec4(pixel.rgb * light, pixel.a);
  }
`;

export function animateWind(canvas: HTMLCanvasElement, image: HTMLImageElement | HTMLCanvasElement, scene: Landscape) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false });
  if (!gl) return;

  const program = gl.createProgram();
  if (!program) return;
  for (const [type, code] of [
    [gl.VERTEX_SHADER, vertexShader(scene)],
    [gl.FRAGMENT_SHADER, fragmentShader],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      gl.deleteProgram(program);
      return;
    }
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("Wind animation unavailable", scene, gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return;
  }

  canvas.width = image instanceof HTMLImageElement ? image.naturalWidth : image.width;
  canvas.height = image instanceof HTMLImageElement ? image.naturalHeight : image.height;
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.useProgram(program);
  const texture = gl.createTexture();
  if (!texture) {
    gl.deleteProgram(program);
    return;
  }
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);

  const bounds = gl.getUniformLocation(program, "bounds");
  const columns = gl.getUniformLocation(program, "columns");
  const rows = gl.getUniformLocation(program, "rows");
  const time = gl.getUniformLocation(program, "t");
  gl.uniform1f(gl.getUniformLocation(program, "height"), 1030 * canvas.height / canvas.width);

  let frame = 0;
  let last = -Infinity;
  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    if (now - last < 1000 / 30 - 1) return;
    last = now;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(time, now / 1000);
    for (const [left, top, right, bottom] of patches[scene]) {
      const width = Math.ceil((right - left) / 4);
      const height = Math.ceil((bottom - top) / 4);
      gl.uniform4f(bounds, left, top, right, bottom);
      gl.uniform1i(columns, width);
      gl.uniform1i(rows, height);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, (width + 2) * 2 * height);
    }
  };
  draw(performance.now());
  canvas.hidden = false;
  return () => {
    cancelAnimationFrame(frame);
    canvas.hidden = true;
    gl.deleteTexture(texture);
    gl.deleteProgram(program);
  };
}
