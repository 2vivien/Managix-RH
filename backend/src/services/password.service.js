const bcrypt          = require('bcryptjs');
const generatePassword = require('../utils/generatePassword');

/**
 * Génère un mot de passe temporaire et retourne
 * le mot de passe en clair + son hash bcrypt
 * @returns {{ plain: string, hash: string }}
 */
const generateTempPassword = async () => {
    const plain = generatePassword();
    const hash  = await bcrypt.hash(plain, 12);
    return { plain, hash };
};

/**
 * Vérifie un mot de passe en clair contre un hash bcrypt
 * @param {string} plain
 * @param {string} hash
 * @returns {boolean}
 */
const verifyPassword = async (plain, hash) => {
    return await bcrypt.compare(plain, hash);
};

/**
 * Hash un nouveau mot de passe choisi par l'utilisateur
 * @param {string} plain
 * @returns {string}
 */
const hashPassword = async (plain) => {
    return await bcrypt.hash(plain, 12);
};

module.exports = { generateTempPassword, verifyPassword, hashPassword };