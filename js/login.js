// Partie A — Vérification du formulaire
const formulaire = document.querySelector("#formulaire");
const nom = document.querySelector("#username");
const motDePasse = document.querySelector("#password");
const erreurPassword = document.querySelector("#erreur-password");
const bouton = document.querySelector("#bouton");
const message = document.querySelector("#message");
const MOT_DE_PASSE = "javascript2026";
const tropCourt = "Le mot de passe doit contenir au moins 8 caractères.";
const longueurValide = password => password.length >= 8;

motDePasse.addEventListener("input", () => {
    erreurPassword.textContent = longueurValide(motDePasse.value) ? "" : tropCourt;
    message.textContent = "";
});

function verifierSaisie(username, password) {
    if (!username.trim() || !password.trim()) {
        throw new Error("Veuillez remplir les deux champs.");
    }
    if (!longueurValide(password)) throw new Error(tropCourt);
}

// Simulation du délai de réponse du serveur
function attendre(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function verifierConnexion(username, password) {
    await attendre(1500);
    if (password !== MOT_DE_PASSE) {
        throw new Error("Nom d'utilisateur ou mot de passe incorrect.");
    }
    return username;
}

formulaire.addEventListener("submit", async e => {
    e.preventDefault();
    if (bouton.disabled) return;
    const username = nom.value.trim();
    const password = motDePasse.value;
    message.textContent = "";
    erreurPassword.textContent = "";

    try {
        verifierSaisie(username, password);
        bouton.disabled = true;
        bouton.textContent = "Connexion...";
        await verifierConnexion(username, password);
        window.location.href = `todo.html?username=${encodeURIComponent(username)}`;
    } catch (erreur) {
        message.textContent = erreur.message;
    } finally {
        bouton.disabled = false;
        bouton.textContent = "Se connecter";
    }
});
