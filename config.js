/**
 * config.js
 * Centralise les constantes de configuration globale de l'application.
 * Principe SRP : un seul fichier responsable de la configuration.
 */
const CONFIG = {
    canvas: {
        width: 800,
        height: 500,
        bgColor: "#41567E",
        strokeColor: "#FEE",
        marginX: 80,
        marginY: 60,
    },
    animation: {
        maxStep: 10,
        intervalMs: 100,
    },
    bubble: {
        minRadius: 8,
        maxRadius: 40,
    },
    color: {
        minCount: 10,
        maxCount: 100,
        defaultAlphaSimple: 0.9,
        defaultAlphaOther: 0.8,
    },
};
