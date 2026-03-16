/**
 * affiche.js
 * Principe SRP : Affiche n'est plus qu'un orchestrateur.
 *   - La création du canvas et du DOM → CanvasFactory (ci-dessous)
 *   - Le rendu → CanvasRenderer
 *   - L'animation → AnimationController
 *   - La création des bulles → BubbleFactory
 *   - Les couleurs → Coloriste
 *   - L'encodage → Encodage
 *
 * Principe DIP : Affiche dépend des abstractions (interfaces implicites en JS)
 *                et reçoit ses collaborateurs par injection dans le constructeur.
 */

// ─── Petite fabrique de canvas (SRP) ──────────────────────────────────────────
// Extrait la création du DOM de la classe Affiche pour respecter SRP.
class CanvasFactory {
    /**
     * Crée un <canvas> et l'ajoute au body.
     * @param {number} width
     * @param {number} height
     * @returns {{ canvas: HTMLCanvasElement, gc: CanvasRenderingContext2D }}
     */
    static create(width, height) {
        const canvas = document.createElement("canvas");
        canvas.setAttribute("width", width);
        canvas.setAttribute("height", height);
        document.body.appendChild(canvas);

        if (!canvas.getContext) {
            canvas.write("Votre navigateur ne peut visualiser cette page correctement");
            return { canvas, gc: null };
        }

        return { canvas, gc: canvas.getContext("2d") };
    }
}

// ─── Affiche (orchestrateur) ──────────────────────────────────────────────────
class Affiche {
    /**
     * @param {object[]} data
     * @param {number}   [width]
     * @param {number}   [height]
     */
    constructor(data, width = CONFIG.canvas.width, height = CONFIG.canvas.height) {
        // 1. Création du canvas via la fabrique dédiée
        const { canvas, gc } = CanvasFactory.create(width, height);
        this._canvas = canvas;
        this._gc     = gc;
        this._width  = width;
        this._height = height;

        // 2. Encodage
        const config       = Encodage.generateConfig(data);
        this._encodage     = new Encodage(data, config);

        // 3. Rendu bas niveau (principe DIP : injection du gc)
        this._renderer = new CanvasRenderer(gc, width, height);

        // 4. Création des bulles (principe DIP : injection via fabrique)
        const factory  = new BubbleFactory(
            this._encodage,
            { width, height },
            { x: CONFIG.canvas.marginX, y: CONFIG.canvas.marginY }
        );
        this._bubbles = factory.createBubbles(data);

        // 5. Palette de couleurs (principe ISP : on passe seulement gc, pas this)
        const popMax       = Encodage._getMinMax(data, "a9").max;
        this._colorSwatcher = new Coloriste(Math.ceil(popMax), gc);

        // 6. Animation (principe DIP : callbacks injectés, pas de référence à Affiche)
        this._animation = new AnimationController(
            CONFIG.animation.maxStep,
            CONFIG.animation.intervalMs,
            (step, maxStep) => this._renderer.drawAnimatedFrame(this._bubbles, this._colorSwatcher, step, maxStep),
            ()              => this._renderer.drawFrame(this._bubbles, this._colorSwatcher)
        );

        // 7. Événements canvas
        canvas.addEventListener("dblclick", () => this._onDoubleClick());
        canvas.addEventListener("click",    (e) => this._onClick(e));

        // 8. Footer
        this._appendFooter();

        // 9. Démarrage
        this._renderer.drawFrame(this._bubbles, this._colorSwatcher);
        this._animation.start();
    }

    // ─── Gestionnaires d'événements ──────────────────────────────────────────

    _onClick(e) {
        const rect   = this._canvas.getBoundingClientRect();
        const x      = e.clientX - rect.left;
        const y      = e.clientY - rect.top;
        const bubble = this._getBubbleAt(x, y);
        if (bubble) {
            bubble.select();
            this._renderer.drawFrame(this._bubbles, this._colorSwatcher);
        }
    }

    _onDoubleClick() {
        this._colorSwatcher.changeColorSwatch();
        this._renderer.drawFrame(this._bubbles, this._colorSwatcher);
    }

    // ─── Utilitaires privés ───────────────────────────────────────────────────

    /**
     * Retourne la première bulle qui contient le point (x, y).
     * @param {number} x
     * @param {number} y
     * @returns {Bulle|undefined}
     */
    _getBubbleAt(x, y) {
        return this._bubbles.find((b) => b.contains(x, y));
    }

    /** Ajoute le footer d'information au bas de la page. */
    _appendFooter() {
        const footer = document.createElement("div");
        footer.id = "footer";
        footer.innerHTML =
            "<p>Mountaz Hasco&euml;t - Universit&eacute; de Montpellier <br>" +
            "Visualisation des pays de l'UE " +
            "(Cliquez sur une bulle pour voir les détails, double-cliquez pour changer les couleurs)</p>";
        document.body.appendChild(footer);
    }
}
