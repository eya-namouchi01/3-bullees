/**
 * bulle.js
 * Principe SRP : la classe Bulle gère uniquement l'état et le dessin d'une bulle.
 * Elle ne connaît ni l'animation ni la gestion des événements.
 */
class Bulle {
    /**
     * @param {string}   p_name     - Nom affiché (code pays)
     * @param {number}   p_px       - Position X initiale
     * @param {number}   p_py       - Position Y initiale
     * @param {object}   p_data     - Données brutes du pays
     * @param {number}   p_r        - Rayon souhaité (sera clampé)
     * @param {number}   p_c        - Valeur numérique pour la couleur (population)
     * @param {Encodage} p_encodage - Instance d'encodage
     * @param {object}   p_lien     - Lien d'encodage pour l'étiquette
     */
    constructor(p_name, p_px, p_py, p_data, p_r, p_c, p_encodage, p_lien) {
        this.label           = p_name;
        this.data            = p_data;
        this.currentLocation = { x: p_px, y: p_py };
        this.r               = Math.max(CONFIG.bubble.minRadius, Math.min(CONFIG.bubble.maxRadius, p_r));
        this.data_c          = p_c;
        this.selected        = false;
        this._encodage       = p_encodage;
        this._lien           = p_lien;
    }

    // ─── État ─────────────────────────────────────────────────────────────────

    select() {
        this.selected = !this.selected;
    }

    contains(x, y) {
        const dx = this.currentLocation.x - x;
        const dy = this.currentLocation.y - y;
        return dx * dx + dy * dy <= (this.r + 5) * (this.r + 5);
    }

    move(p_delta) {
        this.currentLocation.x += p_delta.x;
        this.currentLocation.y += p_delta.y;
    }

    moveTo(p_x, p_y) {
        this.currentLocation.x = p_x;
        this.currentLocation.y = p_y;
    }

    /**
     * Calcule l'index couleur à partir de la valeur de population.
     * @param {number} nbColors
     * @returns {number}
     */
    getColorIndex(nbColors) {
        let index = Math.floor(this.data_c);
        if (index >= nbColors) index = nbColors - 1;
        if (index < 0) index = 0;
        return index;
    }

    // ─── Rendu ────────────────────────────────────────────────────────────────

    /**
     * Dessine la bulle sur le contexte 2D fourni.
     * @param {CanvasRenderingContext2D} p_ctx
     * @param {Coloriste}               p_colorSwatcher
     * @param {CanvasGradient}          p_globalGradient
     * @param {number}                  [p_x] - Surcharge de position X (animation)
     * @param {number}                  [p_y] - Surcharge de position Y (animation)
     */
    draw(p_ctx, p_colorSwatcher, p_globalGradient, p_x, p_y) {
        const x = p_x !== undefined ? p_x : this.currentLocation.x;
        const y = p_y !== undefined ? p_y : this.currentLocation.y;

        // Corps de la bulle
        p_ctx.beginPath();
        p_ctx.arc(x, y, this.r, 0, 2 * Math.PI, true);
        p_ctx.fillStyle = p_colorSwatcher.getFillStyle(this, p_globalGradient);
        p_ctx.fill();

        // Étiquette (code pays)
        if (this._lien) {
            const label = this._encodage.getEncodedValue(this.data, this._lien);
            p_ctx.fillStyle  = "white";
            p_ctx.font       = "bold 14px calibri";
            p_ctx.shadowColor = "black";
            p_ctx.shadowBlur = 4;
            this._drawCenteredText(p_ctx, label, x, y);
            p_ctx.shadowBlur = 0;
        }

        // Infos si sélectionnée
        if (this.selected) {
            p_ctx.fillStyle  = "rgb(89, 0, 255)";
            p_ctx.font       = "bold 12px calibri";
            p_ctx.shadowColor = "black";
            p_ctx.shadowBlur = 4;
            this._drawCenteredText(p_ctx, this.data.a0,              x, y - this.r - 15);
            this._drawCenteredText(p_ctx, `PIB: ${this.data.a3}`,    x, y - this.r - 30);
            this._drawCenteredText(p_ctx, `Pop: ${this.data.a9}M`,   x, y - this.r - 45);
            p_ctx.shadowBlur = 0;
        }
    }

    /**
     * Dessine un texte centré horizontalement et verticalement.
     * @param {CanvasRenderingContext2D} p_ctx
     * @param {string} p_text
     * @param {number} p_x
     * @param {number} p_y
     * @private
     */
    _drawCenteredText(p_ctx, p_text, p_x, p_y) {
        p_ctx.textAlign    = "center";
        p_ctx.textBaseline = "middle";
        p_ctx.fillText(p_text, p_x, p_y);
    }
}
