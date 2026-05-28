module.exports = (req, res, next) => {
    // Les administrateurs ne sont pas soumis à l'obligation de changement de mot de passe (connexion OTP)
    if (req.user && req.user.role === 'employee' && req.user.isFirstLogin === true) {
        return res.status(403).json({
            message      : 'Vous devez changer votre mot de passe avant de continuer.',
            mustChangePassword: true
        });
    }
    next();
};