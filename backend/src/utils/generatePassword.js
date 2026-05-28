const crypto = require('crypto');

/**
 * Génère un mot de passe temporaire aléatoire de 10 caractères
 * contenant lettres majuscules, minuscules, chiffres et symboles
 * @returns {string}
 */
const generatePassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%';
    let password = '';
    for (let i = 0; i < 10; i++) {
        password += chars[crypto.randomInt(0, chars.length)];
    }
    return password;
};

module.exports = generatePassword;