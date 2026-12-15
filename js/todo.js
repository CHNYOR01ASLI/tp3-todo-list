// Partie B — Liste de tâches
const urlParams = new URLSearchParams(window.location.search);
const username = urlParams.get("username")?.trim();
const bienvenue = document.querySelector("#bienvenue");
const formulaire = document.querySelector("#form-tache");
const champ = document.querySelector("#nouvelle-tache");
const message = document.querySelector("#message");
const chargement = document.querySelector("#chargement");
const liste = document.querySelector("#liste");
const compteur = document.querySelector("#compteur");
const filtres = document.querySelectorAll(".filtre");
let taches = [];
let filtre = "toutes";
let minuterie;

// Le bouton bonus est créé ici pour conserver le HTML fourni.
const supprimer = document.createElement("button");
supprimer.type = "button";
supprimer.textContent = "Supprimer les tâches terminées";
compteur.after(supprimer);

async function chargerTaches() {
    champ.disabled = true;
    try {
        const reponse = await fetch("data/taches.json");
        if (!reponse.ok) throw new Error("Erreur HTTP");
        const donnees = await reponse.json();
        if (!Array.isArray(donnees)) throw new Error("Format incorrect");
        taches = donnees;
    } catch (erreur) {
        message.classList.add("erreur");
        message.textContent = "Impossible de charger les tâches.";
    } finally {
        chargement.hidden = true;
        champ.disabled = false;
        afficherTaches();
    }
}

function afficherTaches() {
    liste.replaceChildren();
    const visibles = taches.filter(tache => {
        if (filtre === "afaire") return !tache.terminee;
        if (filtre === "terminees") return tache.terminee;
        return true;
    });

    visibles.forEach(tache => {
        const ligne = document.createElement("li");
        const caseACocher = document.createElement("input");
        const texte = document.createElement("span");
        caseACocher.type = "checkbox";
        caseACocher.checked = tache.terminee;
        caseACocher.setAttribute("aria-label", tache.texte);
        // Conserver la position dans le tableau complet, même après filtrage.
        caseACocher.dataset.index = taches.indexOf(tache);
        texte.textContent = tache.texte;
        ligne.classList.toggle("terminee", tache.terminee);
        ligne.append(caseACocher, texte);
        liste.append(ligne);
    });

    const nbTerminees = taches.reduce((total, t) => total + (t.terminee ? 1 : 0), 0);
    compteur.textContent = `${nbTerminees} tâche(s) terminée(s) sur ${taches.length}`;
    supprimer.disabled = nbTerminees === 0;
}

formulaire.addEventListener("submit", e => {
    e.preventDefault();
    const texte = champ.value.trim();
    if (!texte || champ.disabled) return;

    // Un ancien délai ne doit pas effacer un nouveau message.
    clearTimeout(minuterie);
    const doublon = taches.find(t => t.texte.toUpperCase() === texte.toUpperCase());
    if (doublon) {
        message.classList.add("erreur");
        message.textContent = "Cette tâche existe déjà.";
        return;
    }
    taches.push({ texte, terminee: false });
    champ.value = "";
    afficherTaches();
    message.classList.remove("erreur");
    message.textContent = "Tâche ajoutée ✔";
    minuterie = setTimeout(() => {
        message.textContent = "";
    }, 2000);
});

// Un seul écouteur gère toutes les cases, y compris les nouvelles.
liste.addEventListener("change", e => {
    if (e.target.type !== "checkbox") return;
    taches[e.target.dataset.index].terminee = e.target.checked;
    afficherTaches();
});

filtres.forEach(bouton => {
    bouton.addEventListener("click", () => {
        filtre = bouton.dataset.filtre;
        filtres.forEach(b => b.classList.toggle("actif", b === bouton));
        afficherTaches();
    });
});

supprimer.addEventListener("click", () => {
    taches = taches.filter(t => !t.terminee);
    afficherTaches();
});

document.querySelector("#deconnexion").addEventListener("click", e => {
    e.preventDefault();
    bienvenue.textContent = `À bientôt, ${username} !`;
    setTimeout(() => {
        window.location.href = "login.html";
    }, 1000);
});

if (!username) {
    window.location.replace("login.html");
} else {
    bienvenue.textContent = `Bienvenue, ${username} !`;
    chargerTaches();
}
