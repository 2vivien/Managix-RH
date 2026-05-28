/**
 * Calcule les heures de travail effectuées
 * en soustrayant la durée de pause du temps total
 * @param {Date} arrival
 * @param {Date} departure
 * @param {Date|null} breakStart
 * @param {Date|null} breakEnd
 * @returns {number} heures travaillées (décimal, ex: 7.5)
 */
const calculateWorkHours = (arrival, departure, breakStart, breakEnd) => {
    if (!arrival || !departure) return 0;

    let totalMs   = new Date(departure) - new Date(arrival);
    let breakMs   = 0;

    if (breakStart && breakEnd) {
        breakMs = new Date(breakEnd) - new Date(breakStart);
    }

    const workedMs    = totalMs - breakMs;
    const workedHours = workedMs / (1000 * 60 * 60);

    return Math.max(0, Math.round(workedHours * 100) / 100); // arrondi 2 décimales
};

module.exports = { calculateWorkHours };