/**
 * animationController.js
 * Principe SRP : responsable uniquement du cycle de vie de l'animation
 *                (démarrage, avancement des étapes, arrêt).
 * Principe DIP : reçoit un callback onTick et onComplete, n'accède pas à Affiche.
 */
class AnimationController {
    /**
     * @param {number}   p_maxStep   - Nombre d'étapes d'animation
     * @param {number}   p_intervalMs - Intervalle en ms entre chaque frame
     * @param {function} p_onTick    - Appelé à chaque étape avec (step, maxStep)
     * @param {function} p_onComplete - Appelé quand l'animation se termine
     */
    constructor(p_maxStep, p_intervalMs, p_onTick, p_onComplete) {
        this._maxStep    = p_maxStep;
        this._intervalMs = p_intervalMs;
        this._onTick     = p_onTick;
        this._onComplete = p_onComplete;
        this._step       = 0;
        this._timerId    = null;
    }

    /** Démarre l'animation. */
    start() {
        this._step = 0;
        this._timerId = window.setInterval(() => this._tick(), this._intervalMs);
    }

    /** Arrête l'animation proprement. */
    stop() {
        if (this._timerId !== null) {
            window.clearInterval(this._timerId);
            this._timerId = null;
        }
    }

    /** @private */
    _tick() {
        this._onTick(this._step, this._maxStep);

        if (this._step >= this._maxStep) {
            this.stop();
            this._step = 0;
            this._onComplete();
        } else {
            this._step++;
        }
    }
}
