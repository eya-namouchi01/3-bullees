/**
 * coloriste.js
 * Principe SRP : responsable uniquement de la gestion des palettes de couleurs.
 * Principe ISP : ne reçoit plus l'objet `Affiche` entier mais seulement
 *                le contexte 2D (gc) dont il a réellement besoin.
 */
class Coloriste {
    /**
     * @param {number} p_noc - Nombre de couleurs souhaité
     * @param {CanvasRenderingContext2D} p_gc - Contexte 2D pour les dégradés
     */
    constructor(p_noc, p_gc) {
        this._gc = p_gc;
        this.numberOfColors = Math.max(
            CONFIG.color.minCount,
            Math.min(CONFIG.color.maxCount, p_noc)
        );
        this._initColorSwatches();
    }

    // ─── Initialisation ──────────────────────────────────────────────────────

    _initColorSwatches() {
        const noc = this.numberOfColors;
        const { defaultAlphaSimple: aS, defaultAlphaOther: aO } = CONFIG.color;
        this.colorSwatches = [
            this._createSimpleColorSwatch(noc, aS),
            this._createHslaColorSwatch(noc, aO),
            this._createBiColorSwatch(noc, aO),
            this._createMonoColorSwatch(noc, aO),
        ];
        this.currentSwatch = 0;
    }

    // ─── Création des palettes ────────────────────────────────────────────────

    _createSimpleColorSwatch(p_n, p_alpha) {
        const tab = [];
        for (let i = 0; i <= p_n; i++) {
            const g = (1 - i / (p_n + 1)) * 255;
            tab[i] = `rgba(180,${g},128,${p_alpha})`;
        }
        return tab;
    }

    _createHslaColorSwatch(p_n, p_alpha) {
        const tab = [];
        for (let i = 0; i <= p_n; i++) {
            const h = (i / (p_n + 1)) * 360;
            tab[i] = `hsla(${h},60%,60%,${p_alpha})`;
        }
        return tab;
    }

    _createBiColorSwatch(p_n, p_alpha) {
        const tab = [];
        for (let i = 0; i <= p_n; i++) {
            const h1 = (i / (p_n + 1)) * 200;
            const h2 = h1 + 40;
            tab[i] = [
                `hsla(${h1},60%,60%,${p_alpha})`,
                `hsla(${h2},60%,60%,${p_alpha})`,
            ];
        }
        return tab;
    }

    _createMonoColorSwatch(p_n, p_alpha) {
        const tab = [];
        for (let i = 0; i <= p_n; i++) {
            const h = (i / (p_n + 1)) * 360;
            tab[i] = [
                `hsla(${h},60%,90%,${p_alpha})`,
                `hsla(${h},60%,60%,${p_alpha})`,
            ];
        }
        return tab;
    }

    // ─── Accès publics ────────────────────────────────────────────────────────

    changeColorSwatch() {
        this.currentSwatch = (this.currentSwatch + 1) % (this.colorSwatches.length + 1);
    }

    getNbColors() {
        return this.colorSwatches[this.currentSwatch].length;
    }

    getFillColor(p_idx) {
        if (this.currentSwatch < 2) return this.colorSwatches[this.currentSwatch][p_idx];
        if (this.currentSwatch < 4) return this.colorSwatches[this.currentSwatch][p_idx][0];
        return undefined;
    }

    /**
     * Retourne le fillStyle approprié pour une bulle donnée.
     * Principe ISP : utilise uniquement this._gc (contexte 2D), pas l'Affiche entière.
     * @param {Bulle} p_bubble
     * @param {CanvasGradient} globalGradient - Dégradé global pré-calculé
     * @returns {string|CanvasGradient}
     */
    getFillStyle(p_bubble, globalGradient) {
        const swatch = this.colorSwatches[this.currentSwatch];
        let colorIndex = p_bubble.getColorIndex(swatch.length);
        colorIndex = Math.max(0, Math.min(colorIndex, swatch.length - 1));

        switch (this.currentSwatch) {
            case 0:
            case 1:
                return swatch[colorIndex];

            case 2:
            case 3: {
                const { x, y } = p_bubble.currentLocation;
                const r = p_bubble.r;
                const gradient = this._gc.createRadialGradient(
                    x, y - r, r / 2,
                    x, y - r, 2 * r
                );
                gradient.addColorStop(0, swatch[colorIndex][0]);
                gradient.addColorStop(1, swatch[colorIndex][1]);
                return gradient;
            }

            default:
                return globalGradient;
        }
    }
}
