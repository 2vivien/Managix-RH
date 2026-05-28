const crypto = require('crypto');

/**
 * Génère un code OTP numérique à 6 chiffres
 * @returns {string}
 */
const generateOTP = () => {
    return crypto.randomInt(100000, 999999).toString();
};

module.exports = generateOTP;