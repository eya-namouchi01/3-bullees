/**
 * canvasRenderer.js
 * Principe SRP : responsable uniquement du rendu bas niveau sur le canvas
 *                (effacement, dégradé global, dessin des bulles).
 * Principe DIP : reçoit le contexte 2D (gc) en injection, n'accède pas à Affiche.
 */
class CanvasRenderer {
    /**
     * @param {CanvasRenderingContext2D} p_gc
     * @param {number} p_width
     * @param {number} p_height
     */
    constructor(p_gc, p_width, p_height) {
        this._gc     = p_gc;
        this._width  = p_width;
        this._height = p_height;
    }

    /** Efface et redessine le fond. */
    clearCanvas() {
        this._gc.clearRect(0, 0, this._width, this._height);
        this._gc.fillStyle = CONFIG.canvas.bgColor;
        this._gc.fillRect(0, 0, this._width, this._height);
    }

    /**
     * Crée un dégradé linéaire vertical global.
     * @returns {CanvasGradient}
     */
    createGlobalGradient() {
        const gradient = this._gc.createLinearGradient(
            this._width / 2, 0,
            this._width / 2, this._height
        );
        const stops = [
            [200, 89, 50, 0.9],
            [113, 76, 40, 0.7],
            [49, 90, 85, 0.9],
        ];
        stops.forEach((c, i) => {
            gradient.addColorStop(
                i / (stops.length - 1),
                `hsla(${c[0]},${c[1]}%,${c[2]}%,${c[3]})`
            );
        });
        return gradient;
    }

    /**
     * Dessine une liste de bulles (frame statique).
     * @param {Bulle[]}    bubbles
     * @param {Coloriste}  colorSwatcher
     */
    drawFrame(bubbles, colorSwatcher) {
        this.clearCanvas();
        const gradient = this.createGlobalGradient();
        bubbles.forEach((b) => b.draw(this._gc, colorSwatcher, gradient));
    }

    /**
     * Dessine une frame animée : les bulles montent depuis le bas.
     * @param {Bulle[]}   bubbles
     * @param {Coloriste} colorSwatcher
     * @param {number}    step     - Étape courante
     * @param {number}    maxStep  - Étape maximale
     */
    drawAnimatedFrame(bubbles, colorSwatcher, step, maxStep) {
        this.clearCanvas();
        const gradient = this.createGlobalGradient();
        bubbles.forEach((b) => {
            const x = b.currentLocation.x;
            const y = this._height + (step / maxStep) * (b.currentLocation.y - this._height);
            b.draw(this._gc, colorSwatcher, gradient, x, y);
        });
    }
}
