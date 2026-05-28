/* const resend = require('../config/mailer');

const FROM = process.env.MAIL_FROM || 'Managix RH <onboarding@resend.dev>';
 */
/**
 * Envoie un OTP à l'admin par email
 */
/* const sendOTPEmail = async (email, otp) => {
    await resend.emails.send({
        from   : FROM,
        to     : email,
        subject: 'Votre code de connexion Managix RH',
        html   : `
            <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;">
                <h2 style="color:#1a56db;">Managix RH</h2>
                <p>Bonjour,</p>
                <p>Voici votre code de connexion :</p>
                <div style="font-size:32px;font-weight:bold;letter-spacing:8px;
                            color:#1a56db;text-align:center;padding:20px 0;">
                    ${otp}
                </div>
                <p>Ce code est valable <strong>${process.env.OTP_EXPIRES_MINUTES || 10} minutes</strong>.</p>
                <p style="color:#999;font-size:12px;">
                    Si vous n'êtes pas à l'origine de cette demande, ignorez cet email.
                </p>
            </div>
        `
    });
}; */

/**
 * Envoie le mot de passe temporaire à l'employé validé
 */
/* const sendPasswordEmail = async (email, firstName, password) => {
    await resend.emails.send({
        from   : FROM,
        to     : email,
        subject: 'Votre compte Managix RH a été activé',
        html   : `
            <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;">
                <h2 style="color:#1a56db;">Managix RH</h2>
                <p>Bonjour <strong>${firstName}</strong>,</p>
                <p>Votre compte a été validé par l'administrateur.</p>
                <p>Voici vos identifiants de connexion :</p>
                <table style="border-collapse:collapse;width:100%;">
                    <tr>
                        <td style="padding:8px;border:1px solid #ddd;"><strong>Email</strong></td>
                        <td style="padding:8px;border:1px solid #ddd;">${email}</td>
                    </tr>
                    <tr>
                        <td style="padding:8px;border:1px solid #ddd;"><strong>Mot de passe temporaire</strong></td>
                        <td style="padding:8px;border:1px solid #ddd;font-weight:bold;color:#1a56db;">${password}</td>
                    </tr>
                </table>
                <p style="color:#e53e3e;">
                    ⚠️ Vous devrez changer ce mot de passe lors de votre première connexion.
                </p>
                <p style="color:#999;font-size:12px;">
                    Si vous n'êtes pas à l'origine de cette inscription, contactez l'administrateur.
                </p>
            </div>
        `
    });
}; */

/**
 * Envoie une notification de rejet d'inscription à l'employé
 */
/* const sendRejectionEmail = async (email, firstName) => {
    await resend.emails.send({
        from   : FROM,
        to     : email,
        subject: 'Votre demande d\'inscription Managix RH',
        html   : `
            <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;">
                <h2 style="color:#1a56db;">Managix RH</h2>
                <p>Bonjour <strong>${firstName}</strong>,</p>
                <p>Nous vous informons que votre demande d'inscription 
                   a été <strong style="color:#e53e3e;">rejetée</strong> 
                   par l'administrateur.</p>
                <p>Pour plus d'informations, veuillez contacter votre responsable.</p>
            </div>
        `
    });
};

module.exports = { sendOTPEmail, sendPasswordEmail, sendRejectionEmail }; */

const transporter = require('../config/mailer');

const FROM = process.env.MAIL_FROM || 'Managix RH <noreply@managix.com>';

// ──────────────────────────────────────────────────────────────
//  OTP admin
// ──────────────────────────────────────────────────────────────
const sendOTPEmail = async (email, otp) => {
    try {
        await transporter.sendMail({
            from   : FROM,
            to     : email,
            subject: 'Votre code de connexion Managix RH',
            html   : `
                <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;">
                    <h2 style="color:#1a56db;">Managix RH</h2>
                    <p>Bonjour,</p>
                    <p>Voici votre code de connexion :</p>
                    <div style="font-size:32px;font-weight:bold;letter-spacing:8px;
                                color:#1a56db;text-align:center;padding:20px 0;">
                        ${otp}
                    </div>
                    <p>Ce code est valable <strong>${process.env.OTP_EXPIRES_MINUTES || 10} minutes</strong>.</p>
                    <p style="color:#999;font-size:12px;">
                        Si vous n'êtes pas à l'origine de cette demande, ignorez cet email.
                    </p>
                </div>
            `
        });
        console.log('✅ OTP envoyé à:', email);
    } catch (err) {
        console.error('❌ Erreur sendOTPEmail:', err.message);
        throw err;
    }
};

// ──────────────────────────────────────────────────────────────
//  Mot de passe temporaire employé validé
// ──────────────────────────────────────────────────────────────
const sendPasswordEmail = async (email, firstName, password) => {
    try {
        const hasTempPassword = !!password;
        const htmlContent = hasTempPassword ? `
            <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;">
                <h2 style="color:#1a56db;">Managix RH</h2>
                <p>Bonjour <strong>${firstName}</strong>,</p>
                <p>Votre compte a été validé par l'administrateur.</p>
                <p>Voici vos identifiants de connexion :</p>
                <table style="border-collapse:collapse;width:100%;">
                    <tr>
                        <td style="padding:8px;border:1px solid #ddd;">
                            <strong>Email</strong>
                        </td>
                        <td style="padding:8px;border:1px solid #ddd;">
                            ${email}
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:8px;border:1px solid #ddd;">
                            <strong>Mot de passe temporaire</strong>
                        </td>
                        <td style="padding:8px;border:1px solid #ddd;
                                   font-weight:bold;color:#1a56db;">
                            ${password}
                        </td>
                    </tr>
                </table>
                <p style="color:#e53e3e;">
                    ⚠️ Vous devrez changer ce mot de passe lors de votre première connexion.
                </p>
                <p style="color:#999;font-size:12px;">
                    Si vous n'êtes pas à l'origine de cette inscription,
                    contactez l'administrateur.
                </p>
            </div>
        ` : `
            <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;">
                <h2 style="color:#1a56db;">Managix RH</h2>
                <p>Bonjour <strong>${firstName}</strong>,</p>
                <p>Votre compte a été validé par l'administrateur avec succès !</p>
                <p>Vous pouvez à présent vous connecter en utilisant votre adresse e-mail <strong>${email}</strong> et le mot de passe que vous avez choisi lors de votre inscription.</p>
                <p style="color:#999;font-size:12px;margin-top:20px;">
                    Si vous n'êtes pas à l'origine de cette inscription,
                    contactez l'administrateur.
                </p>
            </div>
        `;

        await transporter.sendMail({
            from   : FROM,
            to     : email,
            subject: 'Votre compte Managix RH a été activé',
            html   : htmlContent
        });
        console.log('✅ Email de confirmation de compte envoyé à:', email);
    } catch (err) {
        console.error('❌ Erreur sendPasswordEmail:', err.message);
        throw err;
    }
};

// ──────────────────────────────────────────────────────────────
//  Notification de rejet
// ──────────────────────────────────────────────────────────────
const sendRejectionEmail = async (email, firstName) => {
    try {
        await transporter.sendMail({
            from   : FROM,
            to     : email,
            subject: "Votre demande d'inscription Managix RH",
            html   : `
                <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;">
                    <h2 style="color:#1a56db;">Managix RH</h2>
                    <p>Bonjour <strong>${firstName}</strong>,</p>
                    <p>Nous vous informons que votre demande d'inscription a été
                       <strong style="color:#e53e3e;">rejetée</strong>
                       par l'administrateur.</p>
                    <p>Pour plus d'informations, veuillez contacter votre responsable.</p>
                </div>
            `
        });
        console.log('✅ Email de rejet envoyé à:', email);
    } catch (err) {
        console.error('❌ Erreur sendRejectionEmail:', err.message);
        throw err;
    }
};

module.exports = { sendOTPEmail, sendPasswordEmail, sendRejectionEmail };