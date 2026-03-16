/**
 * mappingStrategies.js
 * Principe OCP : chaque stratégie de mapping est une classe indépendante.
 * Pour ajouter un nouveau type de mapping, on crée une nouvelle classe
 * sans modifier les classes existantes.
 *
 * Principe DIP : Encodage dépend de l'abstraction IMappingStrategy,
 * pas d'implémentations concrètes.
 */

/**
 * Interface (contrat) qu'une stratégie de mapping doit respecter.
 * En JS, ce contrat est documenté et vérifié à l'exécution.
 * @interface IMappingStrategy
 */
class IMappingStrategy {
    /**
     * @param {object} lien - La configuration du lien encodage
     * @returns {function} - Fonction (valeur) => valeurMappée
     */
    // eslint-disable-next-line no-unused-vars
    createFunction(lien) {
        throw new Error("IMappingStrategy.createFunction() doit être implémentée.");
    }
}

/**
 * Stratégie type 0 : retourne la valeur brute sans transformation.
 */
class IdentityMappingStrategy extends IMappingStrategy {
    createFunction(_lien) {
        return (valeur) => valeur;
    }
}

/**
 * Stratégie type 1 : interpolation linéaire entre deux intervalles.
 */
class LinearMappingStrategy extends IMappingStrategy {
    createFunction(lien) {
        const { d_min, d_max, g_min, g_max } = lien;
        return (valeur) => {
            if (d_max === d_min) return g_min; // Éviter division par zéro
            const t = (valeur - d_min) / (d_max - d_min);
            return (1 - t) * g_min + t * g_max;
        };
    }
}

/**
 * Registre des stratégies de mapping.
 * Associe un type (entier) à sa stratégie correspondante.
 * Principe OCP : ajouter un type = ajouter une entrée ici + une classe, sans toucher Encodage.
 */
const MappingStrategyRegistry = {
    0: new IdentityMappingStrategy(),
    1: new LinearMappingStrategy(),

    /**
     * @param {number} type
     * @returns {IMappingStrategy}
     */
    get(type) {
        const strategy = this[type];
        if (!strategy || typeof strategy.createFunction !== "function") {
            throw new Error(`Aucune stratégie de mapping pour le type : ${type}`);
        }
        return strategy;
    },
};
