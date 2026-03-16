/**
 * encodage.js
 * Principe SRP : responsable uniquement du calcul des valeurs encodées.
 * Principe DIP : délègue le mapping à MappingStrategyRegistry (abstraction),
 *                ne connaît pas les implémentations concrètes des stratégies.
 */
class Encodage {
    /**
     * @param {object[]} data - Tableau de données des pays
     * @param {object[]} config - Configuration des liens d'encodage
     */
    constructor(data, config) {
        this.data = data;
        this.config = config;
        this.attributesMinMax = this._calculateAttributesMinMax();
    }

    /**
     * Calcule les min/max pour chaque attribut numérique (a0..a11).
     * @returns {object} - Map attribut → { min, max }
     * @private
     */
    _calculateAttributesMinMax() {
        const minMax = {};
        for (let i = 0; i <= 11; i++) {
            let min = Infinity;
            let max = -Infinity;
            this.data.forEach((item) => {
                const val = item[`a${i}`];
                if (typeof val === "number") {
                    min = Math.min(min, val);
                    max = Math.max(max, val);
                }
            });
            minMax[`a${i}`] = { min, max };
        }
        return minMax;
    }

    /**
     * Retourne la valeur encodée d'un item pour un lien donné.
     * Principe DIP : utilise MappingStrategyRegistry au lieu d'un if/else.
     * @param {object} item - Un pays
     * @param {object} lien - Le lien d'encodage
     * @returns {*}
     */
    getEncodedValue(item, lien) {
        const valeur = item[`a${lien.id}`];
        const strategy = MappingStrategyRegistry.get(lien.type);
        return strategy.createFunction(lien)(valeur);
    }

    /**
     * Génère la configuration d'encodage à partir des données.
     * Principe SRP : méthode statique utilitaire, ne dépend d'aucun état d'instance.
     * @param {object[]} data
     * @returns {object[]}
     */
    static generateConfig(data) {
        const pibMinMax       = Encodage._getMinMax(data, "a3");
        const popMinMax       = Encodage._getMinMax(data, "a9");
        const superficieMinMax = Encodage._getMinMax(data, "a8");

        return [
            { id: 0, type: 0 }, // a0 - Nom du pays
            { id: 1, type: 0 }, // a1 - Code du pays
            { id: 2, type: 0 }, // a2 - Nom long
            { id: 3, type: 1, d_min: pibMinMax.min,        d_max: pibMinMax.max,        g_min: 10, g_max: 40 }, // PIB/hab → taille
            { id: 8, type: 1, d_min: superficieMinMax.min, d_max: superficieMinMax.max, g_min: 0,  g_max: 1  }, // Superficie → position Y normalisée
            { id: 9, type: 1, d_min: popMinMax.min,        d_max: popMinMax.max,        g_min: 0,  g_max: 360 }, // Population → couleur
        ];
    }

    /**
     * Utilitaire statique : min/max d'une dimension dans un jeu de données.
     * @param {object[]} data
     * @param {string} dimension
     * @returns {{ min: number, max: number }}
     * @private
     */
    static _getMinMax(data, dimension) {
        let min = Infinity, max = -Infinity;
        data.forEach((d) => {
            if (d[dimension] > max) max = d[dimension];
            if (d[dimension] < min) min = d[dimension];
        });
        return { min, max };
    }
}
