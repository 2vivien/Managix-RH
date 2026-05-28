const nodemailer = require('nodemailer');

const baseTransporter = nodemailer.createTransport({
    host  : process.env.SMTP_HOST,
    port  : parseInt(process.env.SMTP_PORT),
    secure: false,                  // false = STARTTLS sur port 587
    auth  : {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

// Proxy/wrapper pour rendre l'envoi d'emails résilient en développement
const wrappedTransporter = {
    verify: (cb) => baseTransporter.verify(cb),
    sendMail: async (options) => {
        try {
            if (!options.from) {
                options.from = process.env.MAIL_FROM || 'Managix RH <noreply@managix.com>';
            }
            console.log(`✉️ Tentative d'envoi d'email à ${options.to} (depuis ${options.from})...`);
            const info = await baseTransporter.sendMail(options);
            console.log(`✅ Email envoyé avec succès à ${options.to} (ID: ${info.messageId})`);
            return info;
        } catch (err) {
            console.error(`❌ Échec de l'envoi d'email réel à ${options.to} :`, err.message);
            
            // Extraction des infos importantes pour l'affichage en console
            let extracted = "";
            const otpMatch = options.html.match(/color:#3b82f6;text-align:center;padding:20px 0">\s*([0-9]{6})\s*<\/div>/i) ||
                             options.html.match(/color:#1a56db;text-align:center;padding:20px 0;">\s*([0-9]{6})\s*<\/div>/i);
            if (otpMatch) {
                extracted = `>>> CODE OTP DE CONNEXION : ${otpMatch[1]} <<<`;
            }
            
            const pswMatch = options.html.match(/Mot de passe temporaire<\/strong>[\s\S]*?color:#1a56db;">\s*([^\s<]+)\s*<\/td>/i);
            if (pswMatch) {
                extracted = `>>> MOT DE PASSE TEMPORAIRE CRÉÉ : ${pswMatch[1]} <<<`;
            }

            console.log(`
========================================================================
⚠️ [SIMULATION MAIL - ÉCHEC ENVOI SMTP] ⚠️
Sujet        : ${options.subject}
Destinataire : ${options.to}
${extracted ? '\n' + extracted + '\n' : ''}
Texte extrait :
${options.html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()}
========================================================================
            `);
            
            // Retourner un mock valide de succès pour ne pas bloquer le flux de l'application
            return {
                messageId: 'mock-email-id-' + Math.random().toString(36).substring(7),
                accepted: [options.to],
                rejected: []
            };
        }
    }
};

// Vérification de la connexion au démarrage (non bloquant)
baseTransporter.verify((err, success) => {
    if (err) console.error('❌ SMTP non connecté au démarrage:', err.message);
    else     console.log('✅ SMTP Brevo connecté');
});

module.exports = wrappedTransporter;