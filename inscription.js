// ILISI Wallet - page de création de compte

import { inscrire } from "../Model/data.js";

let input_nom = document.querySelector("#nom");
let input_prenom = document.querySelector("#prenom");
let input_email = document.querySelector("#email");
let input_mdp = document.querySelector("#mdp");
let input_mdp2 = document.querySelector("#mdp2");
let btn_inscription = document.querySelector("#btn-inscription");
let message = document.querySelector("#message-erreur");

btn_inscription.addEventListener("click", callback);

// touche Entrée dans un champ = clic sur le bouton
[input_nom, input_prenom, input_email, input_mdp, input_mdp2].forEach(champ =>
  champ.addEventListener("keydown", e => { if (e.key === "Enter") callback(); }));

function callback() {
  let resultat = inscrire(input_nom.value, input_prenom.value, input_email.value,
                          input_mdp.value, input_mdp2.value);
  if (resultat.ok) {
    // connexion automatique du nouveau client puis page d'accueil
    sessionStorage.setItem("clientcourant", JSON.stringify(resultat.client));
    window.location.href = "accueil.html";
  } else {
    message.textContent = resultat.message;
  }
}
