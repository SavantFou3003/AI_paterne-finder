export class ModelViewer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.angle = 0.5;
    this.pitch = 0.4;
    this.zoom = 1;
    this.wireframe = false;
    this.textured = true;
    this.dragging = false;
    this.lastX = 0;
    this.lastY = 0;
    this.bind();
    this.render();
  }

  bind() {
    this.canvas.addEventListener('mousedown', (event) => {
      this.dragging = true;
      this.lastX = event.clientX;
      this.lastY = event.clientY;
    });
    window.addEventListener('mouseup', () => { this.dragging = false; });
    window.addEventListener('mousemove', (event) => {
      if (!this.dragging) return;
      this.angle += (event.clientX - this.lastX) * 0.01;
      this.pitch += (event.clientY - this.lastY) * 0.01;
      this.lastX = event.clientX;
      this.lastY = event.clientY;
      this.render();
    });
    this.canvas.addEventListener('wheel', (event) => {
      event.preventDefault();
      this.zoom = Math.min(1.8, Math.max(0.5, this.zoom - event.deltaY * 0.001));
      this.render();
    });
  }

  toggleWireframe() {
    this.wireframe = !this.wireframe;
    this.render();
  }

  toggleTexture() {
    this.textured = !this.textured;
    this.render();
  }

  render() {
    const { width, height } = this.canvas;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#0d121c';
    ctx.fillRect(0, 0, width, height);

    const cube = [
      [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
      [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
    ];

    const faces = [
      [0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4],
      [2, 3, 7, 6], [1, 2, 6, 5], [0, 3, 7, 4],
    ];

    const projected = cube.map((point) => this.project(point, width, height));
    faces.forEach((face, index) => {
      ctx.beginPath();
      face.forEach((vertexIndex, vertexPosition) => {
        const [x, y] = projected[vertexIndex];
        if (vertexPosition === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();

      if (this.textured && !this.wireframe) {
        const hue = 180 + index * 12;
        ctx.fillStyle = `hsla(${hue}, 40%, 45%, 0.75)`;
        ctx.fill();
      }

      ctx.strokeStyle = this.wireframe ? '#9bd3ff' : '#d2efff';
      ctx.lineWidth = this.wireframe ? 1.6 : 1;
      ctx.stroke();
    });
  }

  project([x, y, z], width, height) {
    const cosY = Math.cos(this.angle);
    const sinY = Math.sin(this.angle);
    const cosX = Math.cos(this.pitch);
    const sinX = Math.sin(this.pitch);

    const dx = x * cosY - z * sinY;
    const dz = x * sinY + z * cosY;
    const dy = y * cosX - dz * sinX;
    const depth = y * sinX + dz * cosX + 4;

    const fov = 190 * this.zoom;
    return [
      width / 2 + (dx * fov) / depth,
      height / 2 + (dy * fov) / depth,
    ];
  }
}
