/* Données complètes extraites de la notice Electrolux EOD6P46X (701130118_UserManual_240719TF4Y.pdf)
 * + repères manuels pratiques clairement identifiés.
 */
(function (global) {
  "use strict";

  const OvenApp = (global.OvenApp = global.OvenApp || {});

  const OVEN_META = {
    brand: "Electrolux",
    model: "EOD6P46X",
    pnc: "949499646",
    volume: "72 L",
    energyClass: "A+",
    consumptionConventional: "0.93 kWh/cycle",
    consumptionFan: "0.69 kWh/cycle",
    standby: "0.8 W",
    bulb: "Halogène résistante à 300 °C (classe G)",
    cavityWaterMax: "250 ml d'eau du robinet max (four froid uniquement)",
    pdfPath: "./701130118_UserManual_240719TF4Y.pdf"
  };

  const CATEGORIES = [
    { id: "all", label: "Tous" },
    { id: "fav", label: "Favoris" },
    { id: "assisted", label: "P1-P45 Assistée" },
    { id: "manual-repere", label: "Repères manuels" },
    { id: "eco-humide", label: "Notice Éco / IEC" },
    { id: "viande", label: "Viandes" },
    { id: "volaille", label: "Volailles" },
    { id: "poisson", label: "Poissons" },
    { id: "pizza-pain", label: "Pizza & Pain" },
    { id: "patisserie", label: "Pâtisserie" },
    { id: "plat", label: "Plats & Gratins" },
    { id: "accompagnement", label: "Légumes & Pdt" },
    { id: "surgele", label: "Surgelés" }
  ];

  // 9 modes physiques de la manette de gauche (p. 10-11)
  const MODES = [
    {
      id: "true-fan",
      name: "Chaleur tournante",
      icon: "true-fan",
      order: 1,
      summary: "Rôtir la viande et cuire les gâteaux sur un ou plusieurs niveaux grâce à la turbine qui répartit la chaleur.",
      bestFor: "Gâteaux, biscuits sur 2 niveaux (2 et 4), rôtis, légumes, poissons.",
      recommendedLevel: "Niveau 2 ou 3 (ou 2 et 4 ensemble)",
      tempTip: "Réglez 15 à 20 °C de moins qu'en Chauffage Haut/Bas.",
      warnings: ["Le préchauffage rapide (appui long sur le thermomètre >>) est compatible avec ce mode."]
    },
    {
      id: "conventional",
      name: "Chauffage Haut/Bas",
      icon: "conventional",
      order: 2,
      summary: "Chaleur statique par le haut et le bas pour cuire et rôtir sur un seul niveau.",
      bestFor: "Pâtisseries traditionnelles, génoises, tartes, rôtis sur un seul étage.",
      recommendedLevel: "Niveau 2 ou 3",
      tempTip: "Température standard des recettes de cuisine classiques.",
      warnings: ["Un seul niveau de grille à la fois."]
    },
    {
      id: "steambake",
      name: "SteamBake (Vapeur)",
      icon: "steambake",
      order: 3,
      summary: "Ajoute de l'humidité au démarrage pour une croûte dorée et croustillante, une mie aérée, ou un réchauffage juteux.",
      bestFor: "Pains, baguettes, brioches, tartes, poulet, réchauffage des restes sans dessécher.",
      recommendedLevel: "Niveau 2",
      tempTip: "Suivre impérativement la procédure à froid (max 250 ml d'eau).",
      warnings: [
        "OBLIGATOIRE : remplir le creux du fond avec max 250 ml d'eau du robinet quand le four est FROID.",
        "Ne jamais verser d'eau lorsque le four est chaud ou en cours de cuisson.",
        "Préchauffer le four vide 10 min pour générer la vapeur avant d'enfourner.",
        "Ouvrir la porte avec précaution (échappement de vapeur brûlante) et essuyer l'eau restante une fois le four refroidi."
      ]
    },
    {
      id: "frozen",
      name: "Plats Surgelés",
      icon: "frozen",
      order: 4,
      summary: "Fonction dédiée pour rendre les plats surgelés bien croustillants sans préchauffage long.",
      bestFor: "Frites, pommes quartiers, croquettes, nems, beignets surgelés.",
      recommendedLevel: "Niveau 3",
      tempTip: "Étaler en une seule couche sur le plateau de cuisson.",
      warnings: ["Éviter de surcharger la plaque pour garder le croustillant."]
    },
    {
      id: "pizza",
      name: "Fonction Pizza",
      icon: "pizza",
      order: 5,
      summary: "Combine chaleur tournante et chaleur renforcée par la sole (le bas).",
      bestFor: "Pizzas fraîches, tartes salées, quiches, tartes aux fruits à pâte humide.",
      recommendedLevel: "Niveau 1 ou 2",
      tempTip: "Idéal quand la garniture risque de détremper la pâte.",
      warnings: ["La chaleur par le bas est plus intense : surveiller la coloration du dessous."]
    },
    {
      id: "bottom-heat",
      name: "Cuisson de sole",
      icon: "bottom-heat",
      order: 6,
      summary: "Chaleur uniquement par la résistance inférieure pour dorer et rendre le dessous croustillant.",
      bestFor: "Terminer la cuisson d'un fond de tarte ou de quiche trop pâle dessous.",
      recommendedLevel: "Niveau 1 (le plus bas)",
      tempTip: "Utiliser en fin de cuisson ou pour cuire un fond à blanc.",
      warnings: ["Utiliser le premier niveau le plus bas."]
    },
    {
      id: "moist-fan",
      name: "Chaleur Tournante Humide",
      icon: "moist-fan",
      order: 7,
      summary: "Mode Éco-conception (norme IEC 60350-1) utilisant la chaleur résiduelle et une puissance réduite.",
      bestFor: "Petits pains, cookies, meringues, poissons pochés, légumes sans préchauffage.",
      recommendedLevel: "Niveau 2 ou 3 (voir tableau p. 19-20)",
      tempTip: "La température réelle à l'intérieur peut différer de la consigne pour économiser l'énergie.",
      warnings: [
        "L'éclairage du four s'éteint automatiquement au bout de 30 secondes (normal).",
        "Garder la porte fermée pendant toute la cuisson pour ne pas interrompre le cycle éco.",
        "Privilégier des moules foncés et non réfléchissants (meilleure absorption de chaleur)."
      ]
    },
    {
      id: "grill",
      name: "Gril",
      icon: "grill",
      order: 8,
      summary: "Chaleur rayonnante directe par la résistance supérieure.",
      bestFor: "Aliments peu épais, saucisses, brochettes, toasts, pain grillé, croque-monsieur.",
      recommendedLevel: "Niveau 4",
      tempTip: "Préchauffer 10 min pour le pain grillé ; cuisson très rapide (1 à 5 min).",
      warnings: ["Surveiller de près : brunit très vite."]
    },
    {
      id: "turbo-grill",
      name: "Turbo gril",
      icon: "turbo-grill",
      order: 9,
      summary: "Alterne résistance du gril et ventilateur pour rôtir en profondeur tout en dorant.",
      bestFor: "Gros morceaux de viande ou volaille avec os sur un seul niveau, gratins dauphinois, lasagnes.",
      recommendedLevel: "Niveau 2 ou 3",
      tempTip: "Pas besoin de tourner la broche : l'air chaud enveloppe le rôti.",
      warnings: ["Utiliser sur un seul niveau."]
    }
  ];

  // 45 programmes de Cuisson Assistée P1-P45 (Notice p. 12-15)
  // Champs vérifiés ligne par ligne depuis les tableaux du PDF.
  const ASSISTED_PROGRAMS = [
    {
      id: "P1", code: "P1", kind: "assisted", category: "viande",
      title: "Rôti de bœuf, saignant",
      weight: "1 - 1.5 kg ; ép. 4 à 5 cm", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [2], accessory: "Plateau de cuisson",
      instructions: "Faire saisir la viande quelques minutes dans une poêle chaude avant de l'insérer dans le four.",
      keywords: "boeuf bœuf rôti saignant viande"
    },
    {
      id: "P2", code: "P2", kind: "assisted", category: "viande",
      title: "Rôti de bœuf, à point",
      weight: "1 - 1.5 kg ; ép. 4 à 5 cm", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [2], accessory: "Plateau de cuisson",
      instructions: "Faire saisir la viande quelques minutes dans une poêle chaude avant de l'insérer dans le four.",
      keywords: "boeuf bœuf rôti point viande"
    },
    {
      id: "P3", code: "P3", kind: "assisted", category: "viande",
      title: "Rôti de bœuf, bien cuit",
      weight: "1 - 1.5 kg ; ép. 4 à 5 cm", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [2], accessory: "Plateau de cuisson",
      instructions: "Faire saisir la viande quelques minutes dans une poêle chaude avant de l'insérer dans le four.",
      keywords: "boeuf bœuf rôti bien cuit viande"
    },
    {
      id: "P4", code: "P4", kind: "assisted", category: "viande",
      title: "Steak de bœuf, à point",
      weight: "180 - 220 g / pièce ; ép. 3 cm", weightAdjustable: false, preheat: true, waterMl: null,
      levels: [3], accessory: "Plat à rôtir sur grille métallique",
      instructions: "Préchauffer le four. Faire saisir la viande quelques minutes dans une poêle chaude puis enfourner.",
      keywords: "steak pavé boeuf bœuf point viande"
    },
    {
      id: "P5", code: "P5", kind: "assisted", category: "viande",
      title: "Bœuf rôti / braisé (côte, ronde, flanchet)",
      weight: "1.5 - 2 kg", weightAdjustable: true, preheat: false, waterMl: null,
      levels: [2], accessory: "Plat à rôtir sur grille métallique",
      instructions: "Régler le poids sur le four. Saisir la viande à la poêle chaude, ajouter du liquide dans le plat puis enfourner.",
      keywords: "boeuf bœuf braisé côte flanchet ronde daube mijoté"
    },
    {
      id: "P6", code: "P6", kind: "assisted", category: "viande",
      title: "Rôti de bœuf, saignant (basse température)",
      weight: "1 - 1.5 kg ; ép. 4 à 5 cm", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [2], accessory: "Plateau de cuisson",
      instructions: "Cuisson basse température. Saisir quelques minutes dans une poêle chaude puis enfourner.",
      keywords: "boeuf bœuf rôti basse température saignant"
    },
    {
      id: "P7", code: "P7", kind: "assisted", category: "viande",
      title: "Rôti de bœuf, à point (basse température)",
      weight: "1 - 1.5 kg ; ép. 4 à 5 cm", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [2], accessory: "Plateau de cuisson",
      instructions: "Cuisson basse température. Saisir quelques minutes dans une poêle chaude puis enfourner.",
      keywords: "boeuf bœuf rôti basse température point"
    },
    {
      id: "P8", code: "P8", kind: "assisted", category: "viande",
      title: "Rôti de bœuf, bien cuit (basse température)",
      weight: "1 - 1.5 kg ; ép. 4 à 5 cm", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [2], accessory: "Plateau de cuisson",
      instructions: "Cuisson basse température. Saisir quelques minutes dans une poêle chaude puis enfourner.",
      keywords: "boeuf bœuf rôti basse température bien cuit"
    },
    {
      id: "P9", code: "P9", kind: "assisted", category: "viande",
      title: "Filet de bœuf rare (cuisson lente)",
      weight: "0.5 - 1.5 kg ; ép. 5 à 6 cm", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [2], accessory: "Plateau de cuisson",
      instructions: "Cuisson lente. Saisir quelques minutes dans une poêle chaude puis enfourner.",
      keywords: "filet boeuf bœuf saignant rare cuisson lente"
    },
    {
      id: "P10", code: "P10", kind: "assisted", category: "viande",
      title: "Filet de bœuf moyen (cuisson lente)",
      weight: "0.5 - 1.5 kg ; ép. 5 à 6 cm", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [2], accessory: "Plateau de cuisson",
      instructions: "Cuisson lente. Saisir quelques minutes dans une poêle chaude puis enfourner.",
      keywords: "filet boeuf bœuf moyen point cuisson lente"
    },
    {
      id: "P11", code: "P11", kind: "assisted", category: "viande",
      title: "Filet de bœuf cuit (cuisson lente)",
      weight: "0.5 - 1.5 kg ; ép. 5 à 6 cm", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [2], accessory: "Plateau de cuisson",
      instructions: "Cuisson lente. Saisir quelques minutes dans une poêle chaude puis enfourner.",
      keywords: "filet boeuf bœuf bien cuit cuisson lente"
    },
    {
      id: "P12", code: "P12", kind: "assisted", category: "viande",
      title: "Rôti de veau (ex. épaule)",
      weight: "0.8 - 1.5 kg ; ép. 4 cm", weightAdjustable: true, preheat: false, waterMl: null,
      levels: [2], accessory: "Plat à rôtir sur grille métallique (couvert)",
      instructions: "Régler le poids. Saisir à la poêle chaude, ajouter du liquide dans le plat, couvrir le rôti puis enfourner.",
      keywords: "veau rôti épaule"
    },
    {
      id: "P13", code: "P13", kind: "assisted", category: "viande",
      title: "Rôti de porc (collet ou épaule)",
      weight: "1.5 - 2 kg", weightAdjustable: true, preheat: false, waterMl: null,
      levels: [2], accessory: "Plat à rôtir sur grille métallique",
      instructions: "Régler le poids sur le four. Ajouter 200 ml de liquide directement dans le plat à rôtir.",
      keywords: "porc rôti collet épaule échine"
    },
    {
      id: "P14", code: "P14", kind: "assisted", category: "viande",
      title: "Émincé de porc (cuisson lente)",
      weight: "1.5 - 2 kg", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [2], accessory: "Plateau de cuisson",
      instructions: "Retourner la viande à la moitié du temps de cuisson pour faire dorer de manière homogène.",
      keywords: "porc émincé effiloché pulled pork cuisson lente"
    },
    {
      id: "P15", code: "P15", kind: "assisted", category: "viande",
      title: "Filet de porc frais",
      weight: "1 - 1.5 kg ; ép. 5 à 6 cm", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [2], accessory: "Plat à rôtir sur grille métallique",
      instructions: "Faire saisir la viande quelques minutes dans une poêle chaude avant de l'insérer dans le four.",
      keywords: "filet mignon porc frais"
    },
    {
      id: "P16", code: "P16", kind: "assisted", category: "viande",
      title: "Travers de porc (côtes levées)",
      weight: "2 - 3 kg ; crues, ép. 2 à 3 cm", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [3], accessory: "Plat profond",
      instructions: "Ajouter du liquide pour recouvrir le fond du plat. Retourner la viande à mi-cuisson.",
      keywords: "travers porc ribs côtes levées"
    },
    {
      id: "P17", code: "P17", kind: "assisted", category: "viande",
      title: "Gigot d'agneau avec os",
      weight: "1.5 - 2 kg ; ép. 7 à 9 cm", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [2], accessory: "Plat à rôtir sur plateau de cuisson",
      instructions: "Ajouter du liquide dans le plat. Retourner la viande à la moitié du temps de cuisson.",
      keywords: "agneau gigot os pâques"
    },
    {
      id: "P18", code: "P18", kind: "assisted", category: "volaille",
      title: "Poulet entier",
      weight: "1 - 1.5 kg ; frais", weightAdjustable: true, preheat: false, waterMl: "200 ml",
      levels: [2], accessory: "Cocotte sur plateau de cuisson",
      instructions: "Verser 200 ml d'eau dans le bac de la cavité (four froid). Régler le poids. Retourner le poulet à mi-cuisson.",
      keywords: "poulet entier volaille rôti vapeur"
    },
    {
      id: "P19", code: "P19", kind: "assisted", category: "volaille",
      title: "Demi-poulet",
      weight: "0.5 - 0.8 kg", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [3], accessory: "Plateau de cuisson",
      instructions: "Placer sur le plateau de cuisson au niveau 3.",
      keywords: "demi poulet volaille"
    },
    {
      id: "P20", code: "P20", kind: "assisted", category: "volaille",
      title: "Escalope de poulet",
      weight: "180 - 200 g par pièce", weightAdjustable: false, preheat: true, waterMl: null,
      levels: [2], accessory: "Cocotte sur grille métallique",
      instructions: "Préchauffer le four. Faire saisir quelques minutes dans une poêle chaude puis enfourner.",
      keywords: "escalope blanc filet poulet volaille"
    },
    {
      id: "P21", code: "P21", kind: "assisted", category: "volaille",
      title: "Cuisses de poulet fraîches",
      weight: "-", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [3], accessory: "Plateau de cuisson",
      instructions: "Si les cuisses sont marinées, réglez une température inférieure et faites cuire plus longtemps.",
      keywords: "cuisses pilons poulet mariné volaille"
    },
    {
      id: "P22", code: "P22", kind: "assisted", category: "volaille",
      title: "Canard entier",
      weight: "2 - 3 kg", weightAdjustable: true, preheat: false, waterMl: null,
      levels: [2], accessory: "Plat à rôtir sur grille métallique",
      instructions: "Régler le poids. Placer la viande sur un plat à rôtir. Retourner le canard à mi-cuisson.",
      keywords: "canard entier volaille noël"
    },
    {
      id: "P23", code: "P23", kind: "assisted", category: "volaille",
      title: "Oie entière",
      weight: "4 - 5 kg", weightAdjustable: true, preheat: false, waterMl: null,
      levels: [2], accessory: "Poêle profonde / plateau profond",
      instructions: "Régler le poids. Placer sur un plateau de cuisson profond. Retourner l'oie à mi-cuisson.",
      keywords: "oie entière volaille fêtes"
    },
    {
      id: "P24", code: "P24", kind: "assisted", category: "viande",
      title: "Rôti haché (pain de viande)",
      weight: "1 kg", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [2], accessory: "Grille métallique",
      instructions: "Poser sur la grille métallique au niveau 2.",
      keywords: "rôti haché pain viande"
    },
    {
      id: "P25", code: "P25", kind: "assisted", category: "poisson",
      title: "Poisson entier grillé",
      weight: "0.5 - 1 kg par poisson", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [2], accessory: "Plateau de cuisson",
      instructions: "Garnir l'intérieur du poisson avec du beurre, des épices et des herbes.",
      keywords: "poisson entier daurade bar truite grillé"
    },
    {
      id: "P26", code: "P26", kind: "assisted", category: "poisson",
      title: "Filet de poisson",
      weight: "-", weightAdjustable: false, preheat: true, waterMl: null,
      levels: [3], accessory: "Cocotte sur grille métallique",
      instructions: "Préchauffer le four avant de commencer la cuisson.",
      keywords: "filet pavé poisson saumon cabillaud colin"
    },
    {
      id: "P27", code: "P27", kind: "assisted", category: "patisserie",
      title: "Gâteau au fromage (Cheesecake)",
      weight: "-", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [2], accessory: "Moule à charnière Ø 28 cm sur grille métallique",
      instructions: "Utiliser un moule à charnière de 28 cm posé sur la grille au niveau 2.",
      keywords: "gâteau fromage cheesecake dessert"
    },
    {
      id: "P28", code: "P28", kind: "assisted", category: "patisserie",
      title: "Gâteau aux pommes",
      weight: "-", weightAdjustable: false, preheat: true, waterMl: "100 - 150 ml",
      levels: [2], accessory: "Plaque de cuisson",
      instructions: "Verser 100 à 150 ml d'eau dans le bac de la cavité (four froid), puis préchauffer avant d'enfourner.",
      keywords: "gâteau pommes moelleux vapeur dessert"
    },
    {
      id: "P29", code: "P29", kind: "assisted", category: "patisserie",
      title: "Tarte aux pommes (sans vapeur)",
      weight: "-", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [2], accessory: "Moule à tarte sur grille métallique",
      instructions: "Poser le moule à tarte sur la grille métallique au niveau 2.",
      keywords: "tarte pommes dessert pâtisserie"
    },
    {
      id: "P30", code: "P30", kind: "assisted", category: "patisserie",
      title: "Tarte aux pommes (avec vapeur)",
      weight: "-", weightAdjustable: false, preheat: true, waterMl: "100 - 150 ml",
      levels: [2], accessory: "Moule à tarte Ø 22 cm sur grille métallique",
      instructions: "Verser 100 à 150 ml d'eau dans le bac de la cavité (four froid), puis préchauffer. Moule Ø 22 cm.",
      keywords: "tarte pommes vapeur dessert"
    },
    {
      id: "P31", code: "P31", kind: "assisted", category: "patisserie",
      title: "Brownies",
      weight: "2 kg de pâte", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [3], accessory: "Plat profond",
      instructions: "Cuire dans un plat profond au niveau 3.",
      keywords: "brownies chocolat gâteau dessert"
    },
    {
      id: "P32", code: "P32", kind: "assisted", category: "patisserie",
      title: "Muffins",
      weight: "-", weightAdjustable: false, preheat: true, waterMl: "100 - 150 ml",
      levels: [2], accessory: "Moule à muffins sur plateau métallique",
      instructions: "Verser 100 à 150 ml d'eau dans le bac de la cavité (four froid), puis préchauffer.",
      keywords: "muffins cupcakes vapeur goûter"
    },
    {
      id: "P33", code: "P33", kind: "assisted", category: "patisserie",
      title: "Quatre-quarts / Cake",
      weight: "-", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [2], accessory: "Moule quatre-quarts sur grille métallique",
      instructions: "Poser le moule sur la grille métallique au niveau 2.",
      keywords: "quatre quarts cake gâteau"
    },
    {
      id: "P34", code: "P34", kind: "assisted", category: "accompagnement",
      title: "Pommes de terre au four (entières)",
      weight: "1 kg", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [2], accessory: "Plateau de cuisson",
      instructions: "Placer les pommes de terre entières avec la peau directement sur un plateau de cuisson.",
      keywords: "pommes de terre robe champs four patates"
    },
    {
      id: "P35", code: "P35", kind: "assisted", category: "accompagnement",
      title: "Pommes quartiers (potatoes)",
      weight: "1 kg", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [3], accessory: "Plateau de cuisson recouvert de papier sulfurisé",
      instructions: "Couper les pommes de terre en morceaux et disposer sur papier sulfurisé.",
      keywords: "pommes quartiers potatoes patates rôties"
    },
    {
      id: "P36", code: "P36", kind: "assisted", category: "accompagnement",
      title: "Mélange de légumes grillés",
      weight: "1 - 1.5 kg", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [3], accessory: "Plateau de cuisson recouvert de papier sulfurisé",
      instructions: "Couper les légumes en morceaux et disposer sur papier sulfurisé au niveau 3.",
      keywords: "légumes grillés rôtis courgettes poivrons aubergines"
    },
    {
      id: "P37", code: "P37", kind: "assisted", category: "surgele",
      title: "Croquettes surgelées",
      weight: "0.5 kg", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [3], accessory: "Plateau de cuisson",
      instructions: "Disposer sur le plateau de cuisson au niveau 3.",
      keywords: "croquettes surgelées pommes dauphine"
    },
    {
      id: "P38", code: "P38", kind: "assisted", category: "surgele",
      title: "Pommes / Frites surgelées",
      weight: "0.75 kg", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [3], accessory: "Plateau de cuisson",
      instructions: "Étaler sur le plateau de cuisson au niveau 3.",
      keywords: "frites pommes surgelées potatoes"
    },
    {
      id: "P39", code: "P39", kind: "assisted", category: "plat",
      title: "Lasagnes (viande ou légumes, pâtes sèches)",
      weight: "1 - 1.5 kg", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [2], accessory: "Cocotte / plat sur grille métallique",
      instructions: "Pour lasagnes préparées avec des feuilles de pâtes sèches. Niveau 2 sur grille.",
      keywords: "lasagnes pâtes gratin plat"
    },
    {
      id: "P40", code: "P40", kind: "assisted", category: "plat",
      title: "Gratin de pommes de terre (crues)",
      weight: "1 - 1.5 kg", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [1], accessory: "Cocotte / plat sur grille métallique",
      instructions: "Niveau 1 (le plus bas). Tourner le plat d'un demi-tour après la moitié du temps de cuisson.",
      keywords: "gratin dauphinois pommes de terre crues"
    },
    {
      id: "P41", code: "P41", kind: "assisted", category: "pizza-pain",
      title: "Pizza fraîche, pâte fine",
      weight: "-", weightAdjustable: false, preheat: true, waterMl: "100 ml",
      levels: [2], accessory: "Plateau de cuisson recouvert de papier sulfurisé",
      instructions: "Verser 100 ml d'eau dans le bac de la cavité (four froid), puis préchauffer avant d'enfourner.",
      keywords: "pizza fraîche fine vapeur"
    },
    {
      id: "P42", code: "P42", kind: "assisted", category: "pizza-pain",
      title: "Pizza fraîche, pâte épaisse",
      weight: "-", weightAdjustable: false, preheat: true, waterMl: null,
      levels: [2], accessory: "Plateau de cuisson recouvert de papier sulfurisé",
      instructions: "Préchauffer le four avant de placer la pizza sur le plateau au niveau 2.",
      keywords: "pizza fraîche épaisse"
    },
    {
      id: "P43", code: "P43", kind: "assisted", category: "pizza-pain",
      title: "Quiche",
      weight: "-", weightAdjustable: false, preheat: false, waterMl: null,
      levels: [2], accessory: "Plat de cuisson sur grille métallique",
      instructions: "Poser le moule / plat à quiche sur la grille métallique au niveau 2.",
      keywords: "quiche lorraine tarte salée"
    },
    {
      id: "P44", code: "P44", kind: "assisted", category: "pizza-pain",
      title: "Baguette / Ciabatta / Pain blanc",
      weight: "0.8 kg", weightAdjustable: false, preheat: true, waterMl: "150 ml",
      levels: [2], accessory: "Plateau de cuisson recouvert de papier sulfurisé",
      instructions: "Verser 150 ml d'eau dans le bac de la cavité (four froid), puis préchauffer. Prolonger le temps pour le pain blanc.",
      keywords: "baguette ciabatta pain blanc boulangerie vapeur"
    },
    {
      id: "P45", code: "P45", kind: "assisted", category: "pizza-pain",
      title: "Céréales complètes / Riz / Pain noir",
      weight: "1 kg", weightAdjustable: false, preheat: true, waterMl: "150 ml",
      levels: [2], accessory: "Plateau de cuisson + papier sulfurisé / grille métallique",
      instructions: "Verser 150 ml d'eau dans le bac de la cavité (four froid), puis préchauffer avant d'enfourner.",
      keywords: "pain complet noir céréales seigle vapeur"
    }
  ];

  // Tableaux du Chapitre 10 de la notice (Chaleur Tournante Humide p. 19-20 + IEC 60350-1 p. 20)
  const MANUAL_ECO_TABLE = [
    { id: "ECO-1", kind: "eco-humide", source: "Notice Éco Humide", category: "pizza-pain", title: "Petits pains sucrés (16 pcs)", modeId: "moist-fan", temp: "180 °C", duration: "20 - 30 min", levels: [2], accessory: "Plateau ou plat à rôtir", instructions: "Mode Chaleur Tournante Humide (lumière coupée après 30 s, porte fermée).", keywords: "petits pains sucrés brioches" },
    { id: "ECO-2", kind: "eco-humide", source: "Notice Éco Humide", category: "pizza-pain", title: "Petits pains (9 pcs)", modeId: "moist-fan", temp: "180 °C", duration: "30 - 40 min", levels: [2], accessory: "Plateau ou plat à rôtir", instructions: "Mode Chaleur Tournante Humide.", keywords: "petits pains" },
    { id: "ECO-3", kind: "eco-humide", source: "Notice Éco Humide", category: "surgele", title: "Pizza surgelée (0,35 kg)", modeId: "moist-fan", temp: "220 °C", duration: "10 - 15 min", levels: [2], accessory: "Grille métallique", instructions: "Mode Chaleur Tournante Humide sur grille métallique.", keywords: "pizza surgelée" },
    { id: "ECO-4", kind: "eco-humide", source: "Notice Éco Humide", category: "patisserie", title: "Gâteau roulé", modeId: "moist-fan", temp: "170 °C", duration: "25 - 35 min", levels: [2], accessory: "Plateau ou plat à rôtir", instructions: "Mode Chaleur Tournante Humide.", keywords: "gâteau roulé génoise" },
    { id: "ECO-5", kind: "eco-humide", source: "Notice Éco Humide", category: "patisserie", title: "Brownie (mode éco)", modeId: "moist-fan", temp: "175 °C", duration: "25 - 30 min", levels: [3], accessory: "Plateau ou plat à rôtir", instructions: "Mode Chaleur Tournante Humide au niveau 3.", keywords: "brownie chocolat" },
    { id: "ECO-6", kind: "eco-humide", source: "Notice Éco Humide", category: "plat", title: "Soufflé (6 ramequins)", modeId: "moist-fan", temp: "200 °C", duration: "25 - 30 min", levels: [3], accessory: "Ramequins céramique Ø8 x 5 cm sur grille", instructions: "Ne pas ouvrir la porte pendant la cuisson.", keywords: "soufflé fromage ramequins" },
    { id: "ECO-7", kind: "eco-humide", source: "Notice Éco Humide", category: "patisserie", title: "Fond de tarte en génoise", modeId: "moist-fan", temp: "180 °C", duration: "15 - 25 min", levels: [2], accessory: "Moule à tarte foncé Ø28 cm sur grille", instructions: "Privilégier un moule foncé non réfléchissant.", keywords: "fond tarte génoise" },
    { id: "ECO-8", kind: "eco-humide", source: "Notice Éco Humide", category: "patisserie", title: "Gâteau à étages", modeId: "moist-fan", temp: "170 °C", duration: "40 - 50 min", levels: [2], accessory: "Plat foncé Ø26 cm sur grille", instructions: "Mode Chaleur Tournante Humide.", keywords: "gâteau étages layer cake" },
    { id: "ECO-9", kind: "eco-humide", source: "Notice Éco Humide", category: "poisson", title: "Poisson poché (0,3 kg)", modeId: "moist-fan", temp: "180 °C", duration: "20 - 25 min", levels: [3], accessory: "Plateau ou plat à rôtir", instructions: "Mode Chaleur Tournante Humide.", keywords: "poisson poché" },
    { id: "ECO-10", kind: "eco-humide", source: "Notice Éco Humide", category: "poisson", title: "Poisson entier (0,2 kg)", modeId: "moist-fan", temp: "180 °C", duration: "25 - 35 min", levels: [3], accessory: "Plateau ou plat à rôtir", instructions: "Mode Chaleur Tournante Humide.", keywords: "poisson entier" },
    { id: "ECO-11", kind: "eco-humide", source: "Notice Éco Humide", category: "poisson", title: "Filet de poisson (0,3 kg)", modeId: "moist-fan", temp: "180 °C", duration: "25 - 30 min", levels: [3], accessory: "Plaque à pizza foncée sur grille", instructions: "Mode Chaleur Tournante Humide.", keywords: "filet poisson" },
    { id: "ECO-12", kind: "eco-humide", source: "Notice Éco Humide", category: "viande", title: "Viande pochée (0,25 kg)", modeId: "moist-fan", temp: "200 °C", duration: "35 - 45 min", levels: [3], accessory: "Plateau ou plat à rôtir", instructions: "Mode Chaleur Tournante Humide.", keywords: "viande pochée" },
    { id: "ECO-13", kind: "eco-humide", source: "Notice Éco Humide", category: "viande", title: "Chachlyk / Brochettes (0,5 kg)", modeId: "moist-fan", temp: "200 °C", duration: "25 - 30 min", levels: [3], accessory: "Plateau ou plat à rôtir", instructions: "Mode Chaleur Tournante Humide.", keywords: "chachlyk brochettes viande" },
    { id: "ECO-14", kind: "eco-humide", source: "Notice Éco Humide", category: "patisserie", title: "Cookies (16 morceaux)", modeId: "moist-fan", temp: "180 °C", duration: "20 - 30 min", levels: [2], accessory: "Plateau ou plat à rôtir", instructions: "Mode Chaleur Tournante Humide.", keywords: "cookies biscuits pépites" },
    { id: "ECO-15", kind: "eco-humide", source: "Notice Éco Humide", category: "patisserie", title: "Meringues (24 morceaux)", modeId: "moist-fan", temp: "180 °C", duration: "25 - 35 min", levels: [2], accessory: "Plateau ou plat à rôtir", instructions: "Mode Chaleur Tournante Humide.", keywords: "meringues blancs oeuf œuf" },
    { id: "ECO-16", kind: "eco-humide", source: "Notice Éco Humide", category: "patisserie", title: "Muffins (12 morceaux, éco)", modeId: "moist-fan", temp: "170 °C", duration: "30 - 40 min", levels: [2], accessory: "Plateau ou plat à rôtir", instructions: "Mode Chaleur Tournante Humide.", keywords: "muffins" },
    { id: "ECO-17", kind: "eco-humide", source: "Notice Éco Humide", category: "pizza-pain", title: "Petite pâtisserie salée (20 pcs)", modeId: "moist-fan", temp: "180 °C", duration: "25 - 30 min", levels: [2], accessory: "Plateau ou plat à rôtir", instructions: "Feuilletés apéritifs, gougères.", keywords: "pâtisserie salée feuilletés apéro" },
    { id: "ECO-18", kind: "eco-humide", source: "Notice Éco Humide", category: "patisserie", title: "Biscuits pâte sablée (20 pcs)", modeId: "moist-fan", temp: "150 °C", duration: "25 - 35 min", levels: [2], accessory: "Plateau ou plat à rôtir", instructions: "Mode Chaleur Tournante Humide.", keywords: "sablés biscuits pâte sablée" },
    { id: "ECO-19", kind: "eco-humide", source: "Notice Éco Humide", category: "patisserie", title: "Tartelettes (8 morceaux)", modeId: "moist-fan", temp: "170 °C", duration: "20 - 30 min", levels: [2], accessory: "Plateau ou plat à rôtir", instructions: "Mode Chaleur Tournante Humide.", keywords: "tartelettes" },
    { id: "ECO-20", kind: "eco-humide", source: "Notice Éco Humide", category: "accompagnement", title: "Légumes pochés (0,4 kg)", modeId: "moist-fan", temp: "180 °C", duration: "35 - 45 min", levels: [3], accessory: "Plateau ou plat à rôtir", instructions: "Mode Chaleur Tournante Humide.", keywords: "légumes pochés" },
    { id: "ECO-21", kind: "eco-humide", source: "Notice Éco Humide", category: "plat", title: "Omelette végétarienne", modeId: "moist-fan", temp: "200 °C", duration: "25 - 30 min", levels: [3], accessory: "Plaque à pizza sur grille métallique", instructions: "Mode Chaleur Tournante Humide.", keywords: "omelette oeufs œufs végétarienne" },
    { id: "ECO-22", kind: "eco-humide", source: "Notice Éco Humide", category: "accompagnement", title: "Légumes méditerranéens (0,7 kg)", modeId: "moist-fan", temp: "180 °C", duration: "25 - 30 min", levels: [4], accessory: "Plateau ou plat à rôtir", instructions: "Niveau 4.", keywords: "légumes méditerranéens ratatouille rôtis" },
    // Références IEC 60350-1 (p. 20)
    { id: "IEC-1", kind: "eco-humide", source: "Notice IEC 60350-1", category: "patisserie", title: "Petits gâteaux (20 / plateau) - 1 niveau", modeId: "true-fan", temp: "150 - 160 °C", duration: "20 - 35 min", levels: [3], accessory: "Plateau de cuisson", instructions: "En Chauffage Haut/Bas : 170 °C, niveau 3, 20-35 min.", keywords: "petits gâteaux cupcakes madeleines" },
    { id: "IEC-2", kind: "eco-humide", source: "Notice IEC 60350-1", category: "patisserie", title: "Petits gâteaux (20 / plateau) - 2 niveaux", modeId: "true-fan", temp: "150 - 160 °C", duration: "20 - 35 min", levels: [2, 4], accessory: "2 plateaux de cuisson", instructions: "Utiliser les niveaux 2 et 4 en Chaleur tournante.", keywords: "petits gâteaux deux niveaux" },
    { id: "IEC-3", kind: "eco-humide", source: "Notice IEC 60350-1", category: "patisserie", title: "Tarte aux pommes (2 moules Ø20 cm)", modeId: "true-fan", temp: "160 °C", duration: "70 - 90 min", levels: [2], accessory: "Grille métallique", instructions: "En Chauffage Haut/Bas : 180 °C, niveau 2, 70-90 min.", keywords: "tarte pommes moules" },
    { id: "IEC-4", kind: "eco-humide", source: "Notice IEC 60350-1", category: "patisserie", title: "Génoise Ø26 cm (préchauffage 10 min)", modeId: "true-fan", temp: "160 °C", duration: "40 - 50 min", levels: [2], accessory: "Moule sur grille métallique", instructions: "Préchauffer 10 min. Sur 2 niveaux (2 et 4) : 40-60 min. En Haut/Bas : 170 °C.", keywords: "génoise biscuit savoie gâteau" },
    { id: "IEC-5", kind: "eco-humide", source: "Notice IEC 60350-1", category: "patisserie", title: "Sablés (1 ou 2 niveaux)", modeId: "true-fan", temp: "140 - 150 °C", duration: "20 - 45 min", levels: [3], accessory: "Plateau(x) de cuisson", instructions: "1 niveau (3) : 20-40 min. 2 niveaux (2 et 4) : 25-45 min.", keywords: "sablés biscuits noël" },
    { id: "IEC-6", kind: "eco-humide", source: "Notice IEC 60350-1", category: "pizza-pain", title: "Pain grillé / Toasts (préchauffage 10 min)", modeId: "grill", temp: "Max", duration: "1 - 5 min", levels: [4], accessory: "Grille métallique", instructions: "Préchauffer le four 10 min en mode Gril. Surveiller la coloration.", keywords: "pain grillé toast tartine croque bruschetta" }
  ];

  // Repères manuels pratiques du foyer (clairement identifiés comme hors tableau officiel)
  const MANUAL_PRESETS = [
    {
      id: "MAN-1", kind: "manual-repere", source: "Repère manuel", category: "pizza-pain",
      title: "Pizza maison croustillante", modeId: "pizza", temp: "230 °C", duration: "12 - 16 min",
      levels: [1], accessory: "Plateau ou pierre sur grille", preheat: true, waterMl: null,
      instructions: "Préchauffer avec la plaque dedans. Mode Pizza (chaleur tournante + sole renforcée) au niveau 1 ou 2.",
      keywords: "pizza maison pâte croustillante"
    },
    {
      id: "MAN-2", kind: "manual-repere", source: "Repère manuel", category: "pizza-pain",
      title: "Quiche ou tarte salée maison", modeId: "pizza", temp: "190 °C", duration: "30 - 40 min",
      levels: [2], accessory: "Moule sur grille métallique", preheat: true, waterMl: null,
      instructions: "Le mode Pizza cuit mieux la pâte dessous sans la détremper.",
      keywords: "quiche tarte salée poireaux lorraine"
    },
    {
      id: "MAN-3", kind: "manual-repere", source: "Repère manuel", category: "volaille",
      title: "Poulet rôti peau bien croustillante", modeId: "turbo-grill", temp: "190 °C", duration: "60 - 75 min",
      levels: [2], accessory: "Plat à rôtir sur grille ou plateau", preheat: false, waterMl: null,
      instructions: "Pour un poulet d'environ 1.4 kg. Arroser à mi-cuisson. Finir 5 min plus fort si besoin.",
      keywords: "poulet rôti croustillant turbo gril"
    },
    {
      id: "MAN-4", kind: "manual-repere", source: "Repère manuel", category: "plat",
      title: "Gratin de pâtes / légumineuses / légumes", modeId: "turbo-grill", temp: "190 °C", duration: "25 - 35 min",
      levels: [2], accessory: "Plat à gratin sur grille", preheat: false, waterMl: null,
      instructions: "Le Turbo gril gratine le dessus tout en chauffant le cœur.",
      keywords: "gratin pâtes courgettes chou fleur fromage"
    },
    {
      id: "MAN-5", kind: "manual-repere", source: "Repère manuel", category: "pizza-pain",
      title: "Pain / Viennoiseries dorées (SteamBake)", modeId: "steambake", temp: "195 °C", duration: "18 - 25 min",
      levels: [2], accessory: "Plateau + papier sulfurisé", preheat: true, waterMl: "150 - 200 ml",
      instructions: "À FROID : verser l'eau dans le creux du fond, lancer SteamBake, préchauffer 10 min à vide puis enfourner.",
      keywords: "pain baguette croissants brioche steambake vapeur"
    },
    {
      id: "MAN-6", kind: "manual-repere", source: "Repère manuel", category: "plat",
      title: "Réchauffage moelleux (restes, quiche, pain)", modeId: "steambake", temp: "135 °C", duration: "12 - 18 min",
      levels: [2], accessory: "Plat ou grille", preheat: false, waterMl: "100 ml",
      instructions: "À FROID : 100 ml d'eau dans le bac de cavité pour éviter que le plat ne se dessèche.",
      keywords: "réchauffage restes viande pâtes vapeur"
    },
    {
      id: "MAN-7", kind: "manual-repere", source: "Repère manuel", category: "poisson",
      title: "Pavés de saumon ou cabillaud", modeId: "true-fan", temp: "180 °C", duration: "14 - 18 min",
      levels: [3], accessory: "Plat huilé ou papier sulfurisé", preheat: true, waterMl: null,
      instructions: "Adapter selon l'épaisseur des pavés.",
      keywords: "saumon cabillaud pavé poisson"
    },
    {
      id: "MAN-8", kind: "manual-repere", source: "Repère manuel", category: "patisserie",
      title: "Gâteau au yaourt / Moelleux chocolat", modeId: "true-fan", temp: "165 °C", duration: "30 - 40 min",
      levels: [2], accessory: "Moule sur grille métallique", preheat: true, waterMl: null,
      instructions: "En Chaleur tournante, baisser de 15-20 °C par rapport à une recette Haut/Bas (180 °C).",
      keywords: "gâteau yaourt fondant moelleux chocolat"
    },
    {
      id: "MAN-9", kind: "manual-repere", source: "Repère manuel", category: "surgele",
      title: "Frites / Potatoes au four", modeId: "frozen", temp: "210 °C", duration: "20 - 25 min",
      levels: [3], accessory: "Plateau + papier sulfurisé", preheat: false, waterMl: null,
      instructions: "Étaler en une seule couche, remuer à mi-cuisson.",
      keywords: "frites potatoes surgelés"
    }
  ];

  // Horloge, minuteurs et sécurité (p. 9, 16-17)
  const TIMERS = [
    {
      id: "minuteur",
      title: "Minuteur (sonne seulement)",
      icon: "bell",
      badge: "N'ÉTEINT PAS LE FOUR",
      badgeTone: "warning",
      summary: "Simple compte à rebours sonore. Quand le temps est écoulé, le bip retentit mais le four CONTINUE de chauffer.",
      steps: [
        "Appuyez 1 fois sur la touche Horloge jusqu'à afficher 0:00 et l'icône Cloche.",
        "Tournez la manette de droite pour régler la durée.",
        "Appuyez sur OK : le décompte démarre immédiatement."
      ]
    },
    {
      id: "heure-cuisson",
      title: "Heure de cuisson (arrêt auto)",
      icon: "bell-stop",
      badge: "COUPE LA CHAUFFE",
      badgeTone: "success",
      summary: "Règle la durée de cuisson : à la fin du décompte, le signal sonne ET le mode de cuisson s'éteint automatiquement.",
      steps: [
        "Sélectionnez d'abord le mode de cuisson et la température avec les deux manettes.",
        "Appuyez plusieurs fois sur la touche Horloge jusqu'à afficher 0:00 et l'icône Cloche + STOP.",
        "Tournez la manette de droite pour régler la durée, puis appuyez sur OK.",
        "À la fin : appuyez sur OK et remettez la manette gauche sur 0 (Arrêt)."
      ]
    },
    {
      id: "demarrage-retarde",
      title: "Démarrage retardé (départ / fin)",
      icon: "delay-start",
      badge: "DIFFÉRÉ",
      badgeTone: "info",
      summary: "Programme l'heure de début ET l'heure de fin de cuisson automatiquement.",
      steps: [
        "Sélectionnez d'abord le mode de cuisson et la température.",
        "Appuyez sur la touche Horloge jusqu'à afficher l'icône Horloge-flèche et START.",
        "Réglez l'heure de début avec la manette de droite, puis validez par OK.",
        "L'écran affiche --:-- STOP : réglez l'heure de fin puis validez par OK.",
        "À la fin : appuyez sur OK et remettez la manette gauche sur 0."
      ]
    }
  ];

  const QUICK_CONTROLS = [
    {
      id: "fast-preheat",
      icon: "fast-heat",
      title: "Préchauffage rapide",
      how: "Après avoir choisi un mode et une température, maintenez la touche Thermomètre >> enfoncée. Disponible sur certains modes uniquement (le ventilateur peut s'allumer automatiquement)."
    },
    {
      id: "child-lock",
      icon: "lock",
      title: "Verrouillage des touches",
      how: "Maintenez la touche Cadenas enfoncée jusqu'au bip (l'icône clignote 3 fois). Fonctionne four allumé (bloque les réglages en cours) ou four éteint (sécurité enfants). Même geste pour déverrouiller."
    },
    {
      id: "set-clock",
      icon: "clock",
      title: "Remettre l'heure (après coupure / 00:00)",
      how: "Au branchement initial : tournez directement la manette droite puis OK. Sinon : manette gauche sur Menu (3 barres) -> manette droite sur Engrenage (Configurations) + OK -> réglage 01 + OK -> réglez l'heure + OK."
    },
    {
      id: "lamp",
      icon: "lamp",
      title: "Lampe du four",
      how: "Appuyez sur la touche Ampoule pour allumer ou éteindre. Note : en mode Chaleur Tournante Humide, l'éclairage se coupe automatiquement au bout de 30 secondes."
    }
  ];

  const AUTO_SHUTOFF = [
    { tempRange: "30 à 115 °C", maxHours: "12 h 30" },
    { tempRange: "120 à 195 °C", maxHours: "8 h 30" },
    { tempRange: "200 à 245 °C", maxHours: "5 h 30" },
    { tempRange: "250 °C à maximum", maxHours: "3 h 00" }
  ];

  // Sous-menu Configurations 01-11 (p. 15)
  const CONFIGURATIONS = [
    { code: "01", name: "Heure actuelle", values: "Modifier l'horloge (HH:MM)" },
    { code: "02", name: "Affichage Luminosité", values: "1 à 5" },
    { code: "03", name: "Son touches", values: "1 = Bip, 2 = Clic, 3 = Son désactivé" },
    { code: "04", name: "Volume alarme", values: "1 à 4" },
    { code: "05", name: "Compteur (durée fonctionnement)", values: "Marche / Arrêt (max 23 h 59)" },
    { code: "06", name: "Éclairage four", values: "Marche / Arrêt" },
    { code: "07", name: "Préchauffage rapide", values: "Marche / Arrêt" },
    { code: "08", name: "Nettoyage conseillé (rappel pyrolyse)", values: "Marche / Arrêt" },
    { code: "09", name: "Mode démo", values: "Code d'activation / désactivation : 2468" },
    { code: "10", name: "Version du logiciel", values: "Contrôle" },
    { code: "11", name: "Réinitialiser tous les réglages", values: "Oui / Non" }
  ];

  const PYROLYSIS_CHECKLIST = [
    { id: "cold", label: "Le four est froid et la porte est complètement fermée." },
    { id: "accessories", label: "TOUS les accessoires (grilles, plaques, plats, ustensiles antiadhésifs) sont retirés." },
    { id: "rails", label: "Les 2 supports de grille latéraux sont retirés (écarter l'avant puis l'arrière)." },
    { id: "spills", label: "Les gros résidus alimentaires, huiles et graisses ont été essuyés manuellement." },
    { id: "glass", label: "La vitre interne et le tour de porte sont essuyés à l'eau tiède + détergent doux." },
    { id: "cabinet", label: "Aucun autre appareil encastré dans le même meuble ne fonctionne en même temps." },
    { id: "vent", label: "La pièce est aérée ; jeunes enfants et animaux (surtout oiseaux/reptiles) sont éloignés." }
  ];

  const PYROLYSIS_PROGRAMS = [
    { code: "C1", name: "Nettoyage léger", duration: "1 h 00" },
    { code: "C2", name: "Nettoyage normal", duration: "1 h 30" },
    { code: "C3", name: "Nettoyage complet", duration: "2 h 30" }
  ];

  const ERROR_CODES = [
    {
      code: "Err C3",
      symptom: "Message Err C3 à l'écran",
      fix: "Vérifiez que la porte est bien fermée ou que le mécanisme de verrouillage de porte n'est pas cassé."
    },
    {
      code: "Err F102",
      symptom: "Message Err F102 à l'écran",
      fix: "Vérifiez la fermeture complète de la porte et l'état du verrouillage de porte."
    },
    {
      code: "00:00",
      symptom: "L'affichage clignote ou indique 00:00",
      fix: "Coupure de courant survenue. Réglez l'heure actuelle avec la manette de droite puis validez par OK."
    },
    {
      code: "DÉMO / Pas de chauffe",
      symptom: "Le bandeau s'allume mais le four ne chauffe pas",
      fix: "Vérifiez : 1) porte fermée, 2) verrouillage des touches désactivé, 3) arrêt auto non déclenché, 4) Mode démo (Menu -> Configurations -> 09, code 2468) désactivé, 5) disjoncteur."
    },
    {
      code: "Lampe éteinte",
      symptom: "L'éclairage s'éteint pendant la cuisson",
      fix: "Normal en mode Chaleur Tournante Humide (extinction auto après 30 s) ou sous 80 °C sur certains modes. Sinon, l'ampoule halogène 300 °C est grillée."
    },
    {
      code: "Fuite d'eau",
      symptom: "L'eau déborde du creux de la cavité",
      fix: "Le bac est trop rempli : ne jamais dépasser 250 ml d'eau du robinet (et uniquement à froid)."
    },
    {
      code: "Autre code Err...",
      symptom: "Code d'erreur non listé ici",
      fix: "Coupez le fusible / disjoncteur du four au tableau électrique puis réenclenchez-le. Si le code réapparaît, contactez le SAV Electrolux avec PNC 949499646."
    }
  ];

  OvenApp.DATA = {
    OVEN_META,
    CATEGORIES,
    MODES,
    ASSISTED_PROGRAMS,
    MANUAL_ECO_TABLE,
    MANUAL_PRESETS,
    TIMERS,
    QUICK_CONTROLS,
    AUTO_SHUTOFF,
    CONFIGURATIONS,
    PYROLYSIS_CHECKLIST,
    PYROLYSIS_PROGRAMS,
    ERROR_CODES
  };
})(window);
