/**
 * main.js
 * Point d'entrée de l'application.
 * Principe SRP : ce fichier ne fait qu'initialiser l'application.
 */
window.onload = function () {
    if (data && data.length > 0) {
        new Affiche(data);
    } else {
        console.error("Pas de données chargées !");
    }
};
