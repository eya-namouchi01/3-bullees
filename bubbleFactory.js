/**
 * bubbleFactory.js
 * Principe SRP : responsable uniquement de la création des bulles à partir des données.
 * Principe DIP : Affiche ne crée plus directement les Bulle — elle délègue à cette fabrique.
 */
class BubbleFactory {
    /**
     * @param {Encodage} p_encodage
     * @param {object}   p_canvasSize  - { width, height }
     * @param {object}   p_margins     - { x, y }
     */
    constructor(p_encodage, p_canvasSize, p_margins) {
        this._encodage   = p_encodage;
        this._canvasSize = p_canvasSize;
        this._margins    = p_margins;
    }

    /**
     * Crée toutes les bulles à partir d'un tableau de pays.
     * @param {object[]} data
     * @returns {Bulle[]}
     */
    createBubbles(data) {
        const xMinMax  = Encodage._getMinMax(data, "a3");
        const yMinMax  = Encodage._getMinMax(data, "a8");
        const sizeLink = this._encodage.config.find((l) => l.id === 3);
        const labelLink = this._encodage.config.find((l) => l.id === 1);

        const { width, height } = this._canvasSize;
        const { x: marginX, y: marginY } = this._margins;

        return data.map((pays) => {
            const x = marginX + ((pays.a3 - xMinMax.min) / (xMinMax.max - xMinMax.min))
                        * (width - 2 * marginX);

            const yRatio = Math.log(pays.a8) / Math.log(yMinMax.max);
            const y = marginY + yRatio * (height - 2 * marginY);

            const taille = sizeLink
                ? this._encodage.getEncodedValue(pays, sizeLink)
                : 15 + pays.a3 / 20;

            return new Bulle(
                pays.a0,
                x, y,
                pays,
                taille,
                pays.a9,
                this._encodage,
                labelLink
            );
        });
    }
}
