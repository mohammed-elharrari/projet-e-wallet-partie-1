// ILISI Wallet - modèle : données + logique métier

const CLE_STOCKAGE = "ilisi_wallet_db";

// Données de départ (utilisées au premier lancement)
const donneesInitiales = {
    clients: [
        { id: 1, nom: "Zakaria", prenom: "Zakaria", email: "zakaria@ilsi.ma", mdp: "123456", solde: 1500 },
        { id: 2, nom: "Lina",    prenom: "lina",    email: "lina@ilsi.ma",    mdp: "456789", solde: 3000 },
        { id: 3, nom: "Yassine", prenom: "Yassine", email: "yassine@ilsi.ma", mdp: "789123", solde: 2500 }
    ],
    operations: [
        { id: 1, clientId: 1, type: "Dépôt",           montant: 2000, date: "2026-12-01", description: "Alimentation du portefeuille" },
        { id: 2, clientId: 1, type: "Retrait",         montant: 300,  date: "2026-12-03", description: "Retrait au guichet" },
        { id: 3, clientId: 1, type: "Paiement",        montant: 200,  date: "2026-12-05", description: "Facture Internet" },
        { id: 4, clientId: 2, type: "Dépôt",           montant: 3500, date: "2026-12-06", description: "Alimentation du portefeuille" },
        { id: 5, clientId: 2, type: "Virement envoyé", montant: 500,  date: "2026-12-08", description: "Virement vers Yassine" },
        { id: 6, clientId: 3, type: "Dépôt",           montant: 2000, date: "2026-12-07", description: "Alimentation du portefeuille" },
        { id: 7, clientId: 3, type: "Virement reçu",   montant: 500,  date: "2026-12-08", description: "Virement de Lina" }
    ]
};

// Taux de change fixes (1 MAD = ...)
const taux = { MAD: 1, EUR: 0.092, USD: 0.1 };

// ---------- Sauvegarde : les modifications survivent au changement de page ----------
function charger() {
    try {
        let texte = localStorage.getItem(CLE_STOCKAGE);
        if (texte) return JSON.parse(texte);
    } catch (e) { /* stockage indisponible : on repart des données initiales */ }
    return JSON.parse(JSON.stringify(donneesInitiales));
}
const database = charger();

function sauvegarder() {
    try { localStorage.setItem(CLE_STOCKAGE, JSON.stringify(database)); } catch (e) { }
}

// ---------- Logique métier ----------
function verifier(email, mdp) {
    return database.clients.find(c => c.email === email && c.mdp === mdp);
}

function trouverParId(id) {
    return database.clients.find(c => c.id === id);
}

function trouverParEmail(email) {
    return database.clients.find(c => c.email === email.trim().toLowerCase());
}

function operationsDe(clientId) {
    return database.operations.filter(o => o.clientId === clientId);
}

function aujourdhui() {
    return new Date().toISOString().slice(0, 10);
}

function ajouterOperation(clientId, type, montant, description) {
    let id = database.operations.length ? Math.max(...database.operations.map(o => o.id)) + 1 : 1;
    database.operations.push({ id, clientId, type, montant, date: aujourdhui(), description });
}

// Chaque fonction renvoie { ok: true/false, message: "..." }
function deposer(clientId, montant, libelle) {
    let client = trouverParId(clientId);
    if (!(montant > 0)) return { ok: false, message: "Le montant doit être strictement positif." };
    client.solde += montant;
    ajouterOperation(clientId, "Dépôt", montant, libelle || "Dépôt");
    sauvegarder();
    return { ok: true, message: "Dépôt effectué." };
}

function retirer(clientId, montant, libelle) {
    let client = trouverParId(clientId);
    if (!(montant > 0)) return { ok: false, message: "Le montant doit être strictement positif." };
    if (montant > client.solde) return { ok: false, message: "Solde insuffisant." };
    client.solde -= montant;
    ajouterOperation(clientId, "Retrait", montant, libelle || "Retrait");
    sauvegarder();
    return { ok: true, message: "Retrait effectué." };
}

function virement(clientId, emailDest, montant) {
    let source = trouverParId(clientId);
    if (!emailDest || !emailDest.trim()) return { ok: false, message: "Saisissez l'e-mail du destinataire." };
    let dest = trouverParEmail(emailDest);
    if (!dest) return { ok: false, message: "Destinataire introuvable." };
    if (dest.id === source.id) return { ok: false, message: "Impossible de s'envoyer de l'argent à soi-même." };
    if (!(montant > 0)) return { ok: false, message: "Le montant doit être strictement positif." };
    if (montant > source.solde) return { ok: false, message: "Solde insuffisant." };
    source.solde -= montant;
    dest.solde += montant;
    ajouterOperation(source.id, "Virement envoyé", montant, "Virement vers " + dest.nom);
    ajouterOperation(dest.id, "Virement reçu", montant, "Virement de " + source.nom);
    sauvegarder();
    return { ok: true, message: "Virement envoyé à " + dest.nom + "." };
}

function inscrire(nom, prenom, email, mdp, confirmation) {
    nom = nom.trim(); prenom = prenom.trim(); email = email.trim().toLowerCase();
    if (!nom || !prenom || !email || !mdp) return { ok: false, message: "Tous les champs sont obligatoires." };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, message: "Adresse e-mail invalide." };
    if (mdp.length < 6) return { ok: false, message: "Le mot de passe doit contenir au moins 6 caractères." };
    if (mdp !== confirmation) return { ok: false, message: "Les deux mots de passe ne sont pas identiques." };
    if (trouverParEmail(email)) return { ok: false, message: "Cette adresse e-mail est déjà utilisée." };
    let id = Math.max(...database.clients.map(c => c.id)) + 1;
    let client = { id, nom, prenom, email, mdp, solde: 0 };   // nouveau compte : solde 0
    database.clients.push(client);
    sauvegarder();
    return { ok: true, message: "Compte créé avec succès.", client };
}

function convertir(montantMAD, devise) {
    return montantMAD * taux[devise];
}

function totalParType(clientId, type) {
    return operationsDe(clientId).filter(o => o.type === type).reduce((s, o) => s + o.montant, 0);
}

export { inscrire, verifier, trouverParId, operationsDe, deposer, retirer, virement, convertir, totalParType };
