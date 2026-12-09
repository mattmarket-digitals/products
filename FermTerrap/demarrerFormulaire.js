
"use strict";

(() => {

    const boutonCommencer =
        document.getElementById("boutonCommencer");

    const boutonChargerJson =
        document.getElementById("boutonChargerJson");

    const fichierJson =
        document.getElementById("fichierJson");

    const boutonSauvegarderJson =
        document.getElementById("boutonSauvegarderJson");

    const accueilFormulaire =
        document.getElementById("accueilFormulaire");

    const zoneFormulaire =
        document.getElementById("zoneFormulaire");

    const formulaire =
        document.getElementById("formulaireFerme");

    const message =
        document.getElementById("messageFormulaire");

    const secoursJson =
        document.getElementById("secoursJson");


    // ==================================================
    // VÉRIFICATION DES ÉLÉMENTS
    // ==================================================

    if (
        !boutonCommencer ||
        !boutonChargerJson ||
        !fichierJson ||
        !boutonSauvegarderJson ||
        !accueilFormulaire ||
        !zoneFormulaire ||
        !formulaire ||
        !message ||
        !secoursJson
    ) {
        console.error(
            "Éléments nécessaires au démarrage ou à la sauvegarde introuvables."
        );
        return;
    }


    // ==================================================
    // AFFICHER LE FORMULAIRE
    // ==================================================

    function afficherFormulaire() {

        accueilFormulaire.style.display = "none";
        zoneFormulaire.style.display = "block";

        zoneFormulaire.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }


    // ==================================================
    // BOUTON : COMMENCER UNE NOUVELLE FICHE
    // ==================================================

    boutonCommencer.addEventListener("click", () => {

        formulaire.reset();

        if (
            typeof window.initialiserConfidentialiteEmail ===
            "function"
        ) {
            window.initialiserConfidentialiteEmail(formulaire);
        }

        // Masquer le bloc de secours pour une nouvelle fiche.
        secoursJson.style.display = "none";

        afficherFormulaire();
    });


    // ==================================================
    // BOUTON : CHARGER UN FICHIER JSON
    // ==================================================

    boutonChargerJson.addEventListener("click", () => {

        // Ouverture directe du sélecteur de fichiers.
        fichierJson.click();

    });


    // ==================================================
    // LECTURE ET RESTAURATION DU JSON
    // ==================================================

    fichierJson.addEventListener("change", async () => {

        const fichier = fichierJson.files[0];

        if (!fichier) {
            return;
        }

        try {

            const texte = await fichier.text();
            const donnees = JSON.parse(texte);

            // Vérifier la structure du fichier.
            if (
                !donnees ||
                typeof donnees !== "object" ||
                !donnees.repJson ||
                typeof donnees.repJson !== "object" ||
                Array.isArray(donnees.repJson)
            ) {
                throw new Error(
                    "Le fichier ne contient pas une sauvegarde FermTerrap valide."
                );
            }

            const repJson = donnees.repJson;

            // Effacer les éventuelles valeurs précédentes.
            formulaire.reset();

            // Restaurer l'adresse e-mail.
            const champEmail =
                formulaire.querySelector('[name="email"]');

            if (champEmail) {
                champEmail.value = donnees.userMail || "";
            }

            // Compteur pour les champs portant le même nom.
            const compteurs = new Map();

            // Restaurer les champs du formulaire.
            formulaire.querySelectorAll("[name]").forEach(champ => {

                const nom = champ.name;

                if (
                    nom === "email" ||
                    champ.type === "submit" ||
                    champ.type === "button" ||
                    champ.type === "reset" ||
                    champ.type === "file"
                ) {
                    return;
                }

                if (
                    !Object.prototype.hasOwnProperty.call(
                        repJson,
                        nom
                    )
                ) {
                    return;
                }

                const valeur = repJson[nom];

                // Cases à cocher.
                if (champ.type === "checkbox") {

                    if (Array.isArray(valeur)) {
                        champ.checked =
                            valeur.includes(champ.value);
                    } else {
                        champ.checked =
                            valeur === champ.value ||
                            valeur === true;
                    }

                    champ.dispatchEvent(
                        new Event("change", { bubbles: true })
                    );

                    return;
                }

                // Boutons radio.
                if (champ.type === "radio") {

                    champ.checked =
                        String(valeur) === champ.value;

                    if (champ.checked) {
                        champ.dispatchEvent(
                            new Event("change", { bubbles: true })
                        );
                    }

                    return;
                }

                // Autres champs : texte, nombre, select, textarea...
                let valeurChamp = valeur;

                if (Array.isArray(valeur)) {

                    const index = compteurs.get(nom) || 0;

                    valeurChamp = valeur[index] ?? "";

                    compteurs.set(nom, index + 1);
                }

                champ.value =
                    valeurChamp === null ||
                    valeurChamp === undefined
                        ? ""
                        : String(valeurChamp);

                champ.dispatchEvent(
                    new Event("change", { bubbles: true })
                );
            });

            // Réappliquer la confidentialité de l'e-mail.
            if (
                typeof window.initialiserConfidentialiteEmail ===
                "function"
            ) {
                window.initialiserConfidentialiteEmail(formulaire);
            }

            // Masquer le bloc de secours après chargement.
            secoursJson.style.display = "none";

            // Afficher le formulaire rempli.
            afficherFormulaire();

            console.log(
                "Sauvegarde JSON chargée avec succès."
            );

            alert(
                "Votre fiche a bien été chargée.\n\n" +
                "Vous pouvez maintenant la compléter ou la corriger."
            );

        } catch (erreur) {

            console.error(
                "Erreur lors du chargement du JSON :",
                erreur
            );

            alert(
                "Impossible de charger ce fichier JSON.\n\n" +
                erreur.message
            );

        } finally {

            // Permet de sélectionner à nouveau le même fichier.
            fichierJson.value = "";
        }
    });


    // ==================================================
    // AFFICHER LE BLOC DE SECOURS EN CAS D'ERREUR
    // ==================================================

    function actualiserBlocSecours() {

        const erreur =
            message.classList.contains("statut-erreur");

        const etaitMasque =
            secoursJson.style.display === "none";

        secoursJson.style.display =
            erreur ? "block" : "none";

        if (erreur && etaitMasque) {

            requestAnimationFrame(() => {

                secoursJson.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });

            });
        }
    }

    // Surveiller les modifications du message par MutualJsonSave.js.
    const observateurMessage = new MutationObserver(() => {
        actualiserBlocSecours();
    });

    observateurMessage.observe(message, {
        attributes: true,
        attributeFilter: ["class"],
        childList: true,
        characterData: true,
        subtree: true
    });

    // Vérification initiale.
    actualiserBlocSecours();


    // ==================================================
    // TÉLÉCHARGER LA SAUVEGARDE JSON
    // ==================================================

    
boutonSauvegarderJson.addEventListener("click", async () => {

    console.log("Clic sur Télécharger ma sauvegarde JSON.");

    boutonSauvegarderJson.disabled = true;

    try {

        if (typeof window.clefJsonForm !== "function") {
            throw new Error(
                "La fonction clefJsonForm est indisponible."
            );
        }

        // Récupérer les réponses du formulaire.
        const { userMail, repJson } =
            window.clefJsonForm(formulaire);

        const sauvegarde = {
            userMail: userMail,
            repJson: repJson
        };

        const contenu = JSON.stringify(
            sauvegarde,
            null,
            2
        );

        const fichier = new Blob(
            [contenu],
            { type: "application/json;charset=utf-8" }
        );

        const nomFichier = "sauvegarde_FermTerrap.json";


        // ------------------------------------------
        // 1. CHOIX DIRECT DU DOSSIER SI DISPONIBLE
        // ------------------------------------------

        if (
            window.isSecureContext &&
            typeof window.showSaveFilePicker === "function"
        ) {

            try {

                console.log(
                    "Ouverture du sélecteur d'emplacement."
                );

                const handle =
                    await window.showSaveFilePicker({
                        suggestedName: nomFichier,
                        types: [{
                            description: "Fichier JSON",
                            accept: {
                                "application/json": [".json"]
                            }
                        }]
                    });

                const writable =
                    await handle.createWritable();

                await writable.write(fichier);
                await writable.close();

                message.textContent =
                    "Votre sauvegarde a été enregistrée à l'emplacement choisi.";

                message.classList.remove("statut-erreur");
                message.classList.add("statut-pret");

                console.log("Sauvegarde enregistrée.");

                return;

            } catch (erreur) {

                if (erreur.name === "AbortError") {
                    console.log(
                        "L'utilisateur a annulé la sauvegarde."
                    );
                    return;
                }

                console.warn(
                    "Sélecteur d'emplacement indisponible :",
                    erreur
                );

                // On passe au téléchargement classique.
            }
        }


        // ------------------------------------------
        // 2. TÉLÉCHARGEMENT CLASSIQUE
        // ------------------------------------------

        console.log(
            "Utilisation du téléchargement classique."
        );

        const url = URL.createObjectURL(fichier);

        const lien = document.createElement("a");

        lien.href = url;
        lien.download = nomFichier;
        lien.style.display = "none";

        document.body.appendChild(lien);

        lien.click();

        lien.remove();

        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 5000);


        message.textContent =
            "Le téléchargement de votre sauvegarde a été demandé. " +
            "Consultez les téléchargements de votre navigateur.";

        message.classList.remove("statut-erreur");
        message.classList.add("statut-pret");

        console.log(
            "Demande de téléchargement envoyée au navigateur."
        );

        alert(
            "La sauvegarde JSON a été préparée.\n\n" +
            "Si aucune fenêtre de choix de dossier ne s'est ouverte, " +
            "consultez les téléchargements de votre navigateur."
        );

    } catch (erreur) {

        console.error(
            "Erreur pendant la sauvegarde JSON :",
            erreur
        );

        message.textContent =
            "Erreur lors de la création de la sauvegarde : " +
            erreur.message;

        message.classList.remove("statut-pret");
        message.classList.add("statut-erreur");

        alert(
            "Impossible de créer la sauvegarde JSON.\n\n" +
            erreur.message
        );

    } finally {

        boutonSauvegarderJson.disabled = false;
    }
});

console.log(
    "Gestionnaire du bouton de sauvegarde JSON initialisé."
);


})();

/*
"use strict";

(() => {

    const boutonCommencer =
        document.getElementById("boutonCommencer");

    const boutonChargerJson =
        document.getElementById("boutonChargerJson");

    const fichierJson =
        document.getElementById("fichierJson");

    const accueilFormulaire =
        document.getElementById("accueilFormulaire");

    const zoneFormulaire =
        document.getElementById("zoneFormulaire");

    const formulaire =
        document.getElementById("formulaireFerme");

    if (
        !boutonCommencer ||
        !boutonChargerJson ||
        !fichierJson ||
        !accueilFormulaire ||
        !zoneFormulaire ||
        !formulaire
    ) {
        console.error(
            "Éléments nécessaires au démarrage du formulaire introuvables."
        );
        return;
    }

    // ==================================================
    // AFFICHER LE FORMULAIRE
    // ==================================================

    function afficherFormulaire() {

        accueilFormulaire.style.display = "none";
        zoneFormulaire.style.display = "block";

        zoneFormulaire.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    // ==================================================
    // BOUTON : COMMENCER UNE NOUVELLE FICHE
    // ==================================================

    boutonCommencer.addEventListener("click", () => {

        formulaire.reset();

        // Réactualiser la confidentialité de l'e-mail.
        if (
            typeof window.initialiserConfidentialiteEmail ===
            "function"
        ) {
            window.initialiserConfidentialiteEmail(formulaire);
        }

        afficherFormulaire();
    });

    // ==================================================
    // BOUTON : CHARGER UN FICHIER JSON
    // ==================================================

    boutonChargerJson.addEventListener("click", () => {
        fichierJson.click();
    });

    // ==================================================
    // LECTURE ET RESTAURATION DU JSON
    // ==================================================

    fichierJson.addEventListener("change", async () => {

        const fichier = fichierJson.files[0];

        if (!fichier) {
            return;
        }

        try {

            const texte = await fichier.text();
            const donnees = JSON.parse(texte);

            // Vérifier la structure du fichier.
            if (
                !donnees ||
                typeof donnees !== "object" ||
                !donnees.repJson ||
                typeof donnees.repJson !== "object" ||
                Array.isArray(donnees.repJson)
            ) {
                throw new Error(
                    "Le fichier ne contient pas une sauvegarde FermTerrap valide."
                );
            }

            const repJson = donnees.repJson;

            // Effacer les éventuelles valeurs précédentes.
            formulaire.reset();

            // Restaurer l'adresse e-mail.
            const champEmail =
                formulaire.querySelector('[name="email"]');

            if (champEmail) {
                champEmail.value = donnees.userMail || "";
            }

            // Compteur pour les champs portant le même nom.
            const compteurs = new Map();

            // Restaurer les champs du formulaire.
            formulaire.querySelectorAll("[name]").forEach(champ => {

                const nom = champ.name;

                if (
                    nom === "email" ||
                    champ.type === "submit" ||
                    champ.type === "button" ||
                    champ.type === "reset" ||
                    champ.type === "file"
                ) {
                    return;
                }

                if (!Object.prototype.hasOwnProperty.call(repJson, nom)) {
                    return;
                }

                const valeur = repJson[nom];

                // Cases à cocher.
                if (champ.type === "checkbox") {

                    if (Array.isArray(valeur)) {
                        champ.checked = valeur.includes(champ.value);
                    } else {
                        champ.checked =
                            valeur === champ.value ||
                            valeur === true;
                    }

                    champ.dispatchEvent(
                        new Event("change", { bubbles: true })
                    );

                    return;
                }

                // Boutons radio.
                if (champ.type === "radio") {

                    champ.checked =
                        String(valeur) === champ.value;

                    if (champ.checked) {
                        champ.dispatchEvent(
                            new Event("change", { bubbles: true })
                        );
                    }

                    return;
                }

                // Autres champs : texte, nombre, select, textarea...
                let valeurChamp = valeur;

                if (Array.isArray(valeur)) {

                    const index = compteurs.get(nom) || 0;

                    valeurChamp = valeur[index] ?? "";

                    compteurs.set(nom, index + 1);
                }

                champ.value =
                    valeurChamp === null ||
                    valeurChamp === undefined
                        ? ""
                        : String(valeurChamp);

                champ.dispatchEvent(
                    new Event("change", { bubbles: true })
                );
            });

            // Réappliquer la règle de confidentialité de l'e-mail.
            if (
                typeof window.initialiserConfidentialiteEmail ===
                "function"
            ) {
                window.initialiserConfidentialiteEmail(formulaire);
            }

            // Afficher le formulaire rempli.
            afficherFormulaire();

            console.log(
                "Sauvegarde JSON chargée avec succès."
            );

            alert(
                "Votre fiche a bien été chargée.\n\n" +
                "Vous pouvez maintenant la compléter ou la corriger."
            );

        } catch (erreur) {

            console.error(
                "Erreur lors du chargement du JSON :",
                erreur
            );

            alert(
                "Impossible de charger ce fichier JSON.\n\n" +
                erreur.message
            );

        } finally {

            // Permet de sélectionner à nouveau le même fichier.
            fichierJson.value = "";
        }
    });

})();
*/
/*
"use strict";

(() => {

    const boutonCommencer = document.getElementById("boutonCommencer");
    const accueilFormulaire = document.getElementById("accueilFormulaire");
    const zoneFormulaire = document.getElementById("zoneFormulaire");

    if (!boutonCommencer || !accueilFormulaire || !zoneFormulaire) {
        console.error("Éléments nécessaires au démarrage du formulaire introuvables.");
        return;
    }

    boutonCommencer.addEventListener("click", () => {

        // Masquer toute la zone d'accueil
        accueilFormulaire.style.display = "none";

        // Afficher le formulaire et sa phrase finale
        zoneFormulaire.style.display = "block";

        // Placer le début du formulaire en haut de l'écran
        zoneFormulaire.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    });

})();
*/