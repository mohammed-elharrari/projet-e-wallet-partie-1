// ILISI Wallet - page d'accueil

import { trouverParId, operationsDe, deposer, retirer, virement, convertir, totalParType } from "../Model/data.js";

// ---------- Session : sans client connecté, retour à la connexion ----------
const sauvegarde = JSON.parse(sessionStorage.getItem("clientcourant"));
if (!sauvegarde) {
  window.location.href = "index.html";
}
const clientId = sauvegarde.id;
const getClient = () => trouverParId(clientId);   // toujours le solde à jour

// ---------- Éléments du DOM ----------
const titulaire = document.querySelector("#titulaire");
const avatar = document.querySelector(".avatar");
const titulaireCarte = document.querySelector(".carte-solde .cb-bas span");
const soldeEl = document.querySelector("#solde");
const deviseAff = document.querySelector("#devise-affichee");
const selectDevise = document.querySelector("#devise");
const totalDepots = document.querySelector("#total-depots");
const totalRetraits = document.querySelector("#total-retraits");
const nbOperations = document.querySelector("#nb-operations");
const formOperation = document.querySelector("#form-operation");
const typeOperation = document.querySelector("#type-operation");
const montantEl = document.querySelector("#montant");
const libelleEl = document.querySelector("#libelle");
const messageOperation = document.querySelector("#message-operation");
const formVirement = document.querySelector("#form-virement");
const destinataire = document.querySelector("#destinataire");
const montantVirement = document.querySelector("#montant-virement");
const etatVirement = document.querySelector("#etat-virement");
const historique = document.querySelector("#historique");
const totalEl = document.querySelector("#total");
const selectTri = document.querySelector("#tri");
const boutonsFiltre = {
  tout: document.querySelector("#filtre-tout"),
  depots: document.querySelector("#filtre-depots"),
  retraits: document.querySelector("#filtre-retraits")
};
let filtreCourant = "tout";

// ---------- Outils ----------
const format = n => n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function afficherMessage(element, resultat) {
  element.textContent = resultat.message;
  element.style.color = resultat.ok ? "var(--vert)" : "var(--rose)";
}

// ---------- Affichage ----------
function afficherEntete() {
  const c = getClient();
  titulaire.textContent = c.nom + " " + c.prenom;
  titulaireCarte.textContent = (c.nom + " " + c.prenom).toUpperCase();
  avatar.textContent = (c.nom[0] + c.prenom[0]).toUpperCase();
}

function afficherSolde() {
  const devise = selectDevise.value;
  soldeEl.textContent = format(convertir(getClient().solde, devise));
  deviseAff.textContent = devise;
}

function afficherResume() {
  totalDepots.textContent = format(totalParType(clientId, "Dépôt"));
  totalRetraits.textContent = format(totalParType(clientId, "Retrait"));
  nbOperations.textContent = operationsDe(clientId).length;
}

function afficherHistorique() {
  let liste = operationsDe(clientId);

  // filtre
  if (filtreCourant === "depots") liste = liste.filter(o => o.type === "Dépôt");
  if (filtreCourant === "retraits") liste = liste.filter(o => o.type === "Retrait");

  // tri : date (la plus récente d'abord) ou montant (le plus grand d'abord)
  if (selectTri.value === "montant") liste.sort((a, b) => b.montant - a.montant);
  else liste.sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);

  historique.innerHTML = "";
  if (liste.length === 0) {
    historique.innerHTML = '<li class="vide"><span class="vide-icone">🧾</span>Aucune opération pour le moment.</li>';
  }
  let total = 0;
  for (const o of liste) {
    const entrant = (o.type === "Dépôt" || o.type === "Virement reçu");
    total += o.montant;

    const li = document.createElement("li");
    const gauche = document.createElement("div");
    const titre = document.createElement("strong");
    titre.textContent = o.type;
    const detail = document.createElement("small");
    detail.textContent = " " + o.date + " - " + o.description;   // textContent : pas d'injection HTML
    gauche.append(titre, document.createElement("br"), detail);

    const droite = document.createElement("span");
    droite.className = entrant ? "depot" : "retrait";
    droite.textContent = (entrant ? "+" : "-") + format(o.montant) + " MAD";

    li.append(gauche, droite);
    historique.appendChild(li);
  }
  totalEl.textContent = format(total);
}

function toutRafraichir() {
  afficherSolde();
  afficherResume();
  afficherHistorique();
}

// ---------- Événements ----------
selectDevise.addEventListener("change", afficherSolde);
selectTri.addEventListener("change", afficherHistorique);

for (const nom in boutonsFiltre) {
  boutonsFiltre[nom].addEventListener("click", () => {
    filtreCourant = nom;
    for (const n in boutonsFiltre) boutonsFiltre[n].classList.toggle("actif", n === nom);
    afficherHistorique();
  });
}

formOperation.addEventListener("submit", e => {
  e.preventDefault();                                   // pas de rechargement
  const montant = parseFloat(montantEl.value);
  const libelle = libelleEl.value.trim();
  const resultat = typeOperation.value === "depot"
    ? deposer(clientId, montant, libelle)
    : retirer(clientId, montant, libelle);
  afficherMessage(messageOperation, resultat);
  if (resultat.ok) {
    montantEl.value = "";
    libelleEl.value = "";
    toutRafraichir();
  }
});

formVirement.addEventListener("submit", e => {
  e.preventDefault();
  const resultat = virement(clientId, destinataire.value, parseFloat(montantVirement.value));
  afficherMessage(etatVirement, resultat);
  if (resultat.ok) {
    destinataire.value = "";
    montantVirement.value = "";
    toutRafraichir();
  }
});

document.querySelector("#btn-deconnexion").addEventListener("click", () => {
  sessionStorage.removeItem("clientcourant");
  window.location.href = "index.html";
});

// ---------- Démarrage ----------
afficherEntete();
toutRafraichir();
