// ILISI Wallet - page de connexion

import { verifier } from "../Model/data.js";

let input_email = document.querySelector("#email");
let input_mdp = document.querySelector("#mdp");
let btn_connexion = document.querySelector("#btn-connexion");
let btn_afficher = document.querySelector("#btn-afficher-mdp");
let papa = document.querySelector("#message-erreur");

btn_connexion.addEventListener("click", callback);

// touche Entrée dans les champs = clic sur "Se connecter"
[input_email, input_mdp].forEach(champ =>
  champ.addEventListener("keydown", e => { if (e.key === "Enter") callback(); }));

// bouton "Afficher / Masquer" du mot de passe
btn_afficher.addEventListener("click", () => {
  let visible = input_mdp.type === "text";
  input_mdp.type = visible ? "password" : "text";
  btn_afficher.textContent = visible ? "Afficher" : "Masquer";
});

function callback() {
  let email = input_email.value.trim().toLowerCase();
  let mdp = input_mdp.value;
  let currclient = verifier(email, mdp);
  if (currclient) {
    sessionStorage.setItem("clientcourant", JSON.stringify(currclient));
    window.location.href = "accueil.html";
  } else {
    papa.textContent = "";            // efface l'ancien message (sinon il s'empile)
    let errormsg = document.createElement("p");
    errormsg.textContent = "email or password incorrect";
    papa.appendChild(errormsg);
  }
}
