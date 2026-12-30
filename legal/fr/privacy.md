> TEMPLATE, review before publishing

# Politique de confidentialité

Cette politique explique quelles données personnelles {{appName}} et ce site traitent, pourquoi, sur quelle base légale, pendant combien de temps, et quels sont vos droits.

## Responsable du traitement

Le responsable du traitement au sens du règlement général sur la protection des données (RGPD) est {{businessName}}, {{businessAddressInline}}. Pour toute question sur vos données, écrivez à {{businessEmail}}.
{{#if dataProtectionOfficer}}
Délégué à la protection des données : {{dataProtectionOfficer}}
{{/if}}
{{#if representative}}
Notre représentant (art. 27 du RGPD) : {{representative}}
{{/if}}

## En bref

- Ce que vous créez dans l'application reste sur votre appareil{{#if auth}}, sauf si vous vous connectez et faites une sauvegarde dans le cloud{{/if}}.
- Vous pouvez utiliser l'application sans compte.
- Il n'y a pas de publicité. Nous n'utilisons pas d'identifiant publicitaire, nous ne vous suivons pas à travers les applications ou sites web d'autres entreprises et nous ne vendons pas vos données.
{{#if privacySwitches}}
- Dans Réglages, Confidentialité, vous décidez de ce que l'application peut envoyer.
{{/if}}

## Données sur votre appareil

Le contenu que vous créez est enregistré uniquement sur votre appareil, et nous ne pouvons pas le voir. Les sauvegardes que vous exportez sont des fichiers que vous contrôlez. Vos réglages et vos éventuels rappels restent eux aussi sur votre appareil. iOS affiche les rappels sans aucun serveur.

## Achats

Vous achetez les abonnements auprès d'Apple, via l'App Store. Apple gère le paiement, la facturation, la résiliation et les remboursements selon ses propres conditions et sa propre politique de confidentialité. Dans l'Union européenne, le vendeur est Apple Distribution International Ltd. Nous ne recevons jamais vos données de paiement.

Pour vérifier votre abonnement et débloquer l'application, nous utilisons RevenueCat (RevenueCat, Inc., États-Unis). L'application se connecte à RevenueCat au démarrage, même si vous n'avez rien acheté. RevenueCat reçoit :

- un identifiant utilisateur aléatoire que l'application crée et enregistre sur votre appareil{{#if auth}} (votre identifiant de compte à la place, une fois connecté){{/if}}
- les données d'achat qu'Apple fournit pour cette application : produits, prix, dates, statut d'essai et de renouvellement
- l'identifiant qu'iOS attribue à toutes les applications d'un même développeur sur votre appareil (identifier for vendor)
- des données techniques comme votre adresse IP, le type d'appareil, les versions d'iOS et de l'application, la langue et le pays
{{#if analytics}}
- l'identifiant d'installation haché des statistiques d'utilisation, tant qu'elles sont activées (voir ci-dessous)
{{/if}}

RevenueCat nous montre aussi des totaux : combien de personnes ont lancé l'application, dans quels pays et ce qui a été acheté.

**Base légale :** exécution du contrat conclu avec vous (art. 6, paragraphe 1, point b), du RGPD). Sans ces données, nous ne pouvons pas vous fournir l'abonnement payé. Pour les totaux, il s'agit de notre intérêt légitime à savoir comment l'application se vend (art. 6, paragraphe 1, point f), du RGPD). RevenueCat traite les données pour notre compte, en tant que sous-traitant (art. 28 du RGPD).
**Durée de conservation :** tant que vous utilisez l'application. Nous supprimons votre dossier chez RevenueCat sur demande, sauf obligation légale de le conserver.

{{#if analytics}}
## Statistiques d'utilisation

Pour savoir quelles parties de l'application sont utilisées et où les utilisateurs bloquent, l'application envoie des statistiques d'utilisation à TelemetryDeck (TelemetryDeck GmbH, Allemagne ; hébergement dans l'UE).

- **Ce qui est envoyé :** des événements comme « écran ouvert » ou « achat terminé » avec des valeurs fixes et des nombres, l'heure, un identifiant de session aléatoire, ainsi que la langue de l'application et votre réglage de région. Jamais votre contenu, votre nom, votre adresse e-mail ou un identifiant publicitaire.
- **Identifiant d'installation :** un identifiant aléatoire que l'application crée et enregistre sur votre appareil. L'application le hache avant l'envoi, puis TelemetryDeck le hache à nouveau avec sa propre valeur secrète. Selon TelemetryDeck, les données qu'il conserve ne permettent pas de vous identifier.
- **Lien avec les achats :** RevenueCat reçoit aussi l'identifiant d'installation haché, afin que nous puissions voir quelles étapes de l'application mènent à un achat.
- À chaque envoi, votre adresse IP parvient au serveur de TelemetryDeck, comme pour toute connexion internet.

{{#if optIn}}
**Base légale :** votre consentement (art. 6, paragraphe 1, point a), du RGPD). L'enregistrement de l'identifiant d'installation sur votre appareil exige aussi votre consentement (art. 5, paragraphe 3, de la directive 2002/58/CE et, en France, art. 82 de la loi Informatique et Libertés). L'application ne crée aucun identifiant d'installation et n'envoie rien avant votre accord sur le premier écran. Vous pouvez retirer votre consentement à tout moment dans Réglages, Confidentialité, sans effet sur la licéité des envois antérieurs.
{{/if}}
{{#if !optIn}}
**Base légale :** notre intérêt légitime à améliorer l'application, son parcours d'accueil et son offre d'abonnement (art. 6, paragraphe 1, point f), du RGPD). {{#if optOut}}Les statistiques d'utilisation restent activées jusqu'à ce que vous les désactiviez dans Réglages, Confidentialité.{{/if}}{{#if consentNone}}Cette version de l'application n'a pas de bouton pour les statistiques d'utilisation.{{/if}}
{{/if}}
{{#if !consentNone}}
Lorsque vous désactivez les statistiques d'utilisation, les données pas encore envoyées sont supprimées de votre appareil et l'identifiant d'installation est retiré de RevenueCat.
{{/if}}
**Durée de conservation :** TelemetryDeck conserve les statistiques sous une forme qui, selon lui, ne peut plus être reliée à vous. Nous les utilisons tant que nous proposons l'application.

{{/if}}
{{#if crashReports}}
## Rapports de plantage

Quand l'application plante ou rencontre une erreur, elle envoie un rapport à Sentry (Functional Software, Inc., États-Unis). Nous conservons les rapports dans la région de données UE de Sentry (Francfort, Allemagne).

- **Ce qui est envoyé :** l'erreur et l'endroit du code où elle s'est produite, la version et la langue de l'application, le modèle d'appareil, la version d'iOS, des détails techniques comme la mémoire libre et les écrans ouverts juste avant l'erreur. Le texte qui pourrait provenir de votre contenu est supprimé avant l'envoi. Pas de capture d'écran, pas d'identifiant de compte, pas d'adresse e-mail.
- Sentry reçoit votre adresse IP avec chaque rapport. Nous avons configuré Sentry pour qu'il ne la conserve pas.

{{#if optIn}}
**Base légale :** votre consentement (art. 6, paragraphe 1, point a), du RGPD ; pour l'enregistrement et la lecture de données sur votre appareil, aussi art. 5, paragraphe 3, de la directive 2002/58/CE). L'application n'envoie aucun rapport avant votre accord sur le premier écran. Vous pouvez retirer votre consentement à tout moment dans Réglages, Confidentialité, sans effet sur la licéité des envois antérieurs.
{{/if}}
{{#if !optIn}}
**Base légale :** notre intérêt légitime à trouver et corriger les erreurs (art. 6, paragraphe 1, point f), du RGPD). {{#if optOut}}Les rapports de plantage restent activés jusqu'à ce que vous les désactiviez dans Réglages, Confidentialité.{{/if}}{{#if consentNone}}Cette version de l'application n'a pas de bouton pour les rapports de plantage.{{/if}}
{{/if}}
Sentry traite les rapports pour notre compte, en tant que sous-traitant (art. 28 du RGPD).
**Durée de conservation :** Sentry supprime les rapports au plus tard après 90 jours.

{{/if}}
{{#if updates}}
## Mises à jour de l'application

Au démarrage, l'application demande au serveur de mises à jour d'Expo (650 Industries, Inc., États-Unis) si une nouvelle version de son code est disponible. La requête contient un identifiant aléatoire enregistré sur votre appareil (il permet de diffuser une mise à jour d'abord à une partie des appareils), la plateforme et la version de l'application. Expo voit votre adresse IP.

**Base légale :** notre intérêt légitime à livrer les corrections vite et de façon sûre (art. 6, paragraphe 1, point f), du RGPD). Nous n'utilisons ces données pour rien d'autre et ne les conservons pas nous-mêmes.

{{/if}}
{{#if auth}}
## Compte et sauvegarde dans le cloud

Le compte est facultatif. Si vous vous connectez, nous utilisons Supabase (Supabase, Inc., États-Unis ; notre projet stocke les données dans l'UE) pour le compte et vos sauvegardes dans le cloud.

- **Ce que nous conservons :** votre adresse e-mail, votre nom si vous vous connectez avec Apple et le partagez, un identifiant utilisateur, la langue de l'application et vos 5 dernières sauvegardes dans le cloud. Une sauvegarde contient le contenu de l'application. Avec « Se connecter avec Apple », vous pouvez partager une adresse relais privée au lieu de votre vraie adresse.
- Nous envoyons les codes de connexion à votre adresse e-mail. Supabase voit votre adresse IP quand l'application s'y connecte.

**Base légale :** exécution du contrat conclu avec vous (art. 6, paragraphe 1, point b), du RGPD) : vous avez demandé un compte et des sauvegardes. Supabase traite les données pour notre compte, en tant que sous-traitant (art. 28 du RGPD).
**Durée de conservation :** jusqu'à la suppression de votre compte. Celle-ci efface votre compte, votre profil{{#if remotePush}}, vos jetons push{{/if}} et toutes vos sauvegardes dans le cloud. Marche à suivre : [Supprimer votre compte]({{accountDeletionUrl}}).

{{/if}}
{{#if remotePush}}
## Notifications push

Uniquement si vous activez les notifications push dans Réglages, Compte et les autorisez dans iOS. L'application obtient alors un jeton push d'Expo (650 Industries, Inc., États-Unis), qui fonctionne avec le service push d'Apple, et l'enregistre avec votre identifiant utilisateur et la langue de l'application dans notre projet Supabase. Nous envoyons les notifications via Expo, qui les transmet à Apple.

**Base légale :** votre consentement (art. 6, paragraphe 1, point a), du RGPD). Vous pouvez le retirer à tout moment en désactivant les notifications push dans Réglages, Compte.
**Durée de conservation :** nous supprimons le jeton quand vous désactivez les notifications push, vous déconnectez ou supprimez votre compte, ou quand le service push indique qu'il n'est plus valide.

{{/if}}
## E-mails que vous nous envoyez

Quand vous nous écrivez, nous utilisons votre adresse e-mail et votre message pour vous répondre. Quand vous écrivez depuis l'application, elle inscrit dans le message sa version, le modèle de votre appareil, votre version d'iOS et votre langue. Vous le voyez avant l'envoi et vous pouvez l'effacer.

**Base légale :** exécution du contrat (art. 6, paragraphe 1, point b), du RGPD) pour les questions sur votre achat{{#if auth}} ou votre compte{{/if}}, sinon notre intérêt légitime à vous répondre (art. 6, paragraphe 1, point f), du RGPD).
**Durée de conservation :** jusqu'au traitement complet de votre demande, quand plus aucune question de suivi n'est attendue.

## Ce site

Ces pages ne déposent aucun cookie et ne contiennent aucun outil de mesure d'audience. Pour afficher les pages, notre hébergeur traite votre adresse IP dans ses journaux de serveur{{#if websiteHost}} (hébergeur : {{websiteHost}}){{/if}}. Base légale : notre intérêt légitime à disposer d'un site sûr (art. 6, paragraphe 1, point f), du RGPD).

## Destinataires et transferts hors de l'UE

- Apple Distribution International Ltd. (Irlande) pour les achats, en tant que responsable du traitement distinct. Apple transfère des données à Apple Inc. aux États-Unis sur la base des clauses contractuelles types de l'UE.
- RevenueCat, Inc. (États-Unis) : transferts sur la base des clauses contractuelles types de l'UE.
{{#if analytics}}
- TelemetryDeck GmbH (Allemagne) : aucun transfert hors de l'UE.
{{/if}}
{{#if crashReports}}
- Functional Software, Inc. (Sentry, États-Unis) : données stockées dans l'UE. Sentry est certifié au titre du cadre de protection des données UE-États-Unis (Data Privacy Framework, décision d'adéquation de la Commission européenne) et utilise aussi les clauses contractuelles types de l'UE.
{{/if}}
{{#if auth}}
- Supabase, Inc. (États-Unis) : données stockées dans l'UE, transferts sur la base des clauses contractuelles types de l'UE.
{{/if}}
{{#if expo}}
- 650 Industries, Inc. (Expo, États-Unis) : certifié au titre du cadre de protection des données UE-États-Unis (Data Privacy Framework).
{{/if}}
- Notre hébergeur et notre fournisseur de messagerie : s'ils traitent des données hors de l'UE, c'est sur la base d'une décision d'adéquation de la Commission européenne ou des clauses contractuelles types de l'UE.

Vous pouvez obtenir une copie des clauses contractuelles types en écrivant à {{businessEmail}}.

## Vos droits

Vous avez le droit :

- d'accéder à vos données et d'en obtenir une copie (art. 15 du RGPD)
- de faire rectifier des données inexactes (art. 16 du RGPD)
- de faire effacer vos données (art. 17 du RGPD)
- de faire limiter le traitement (art. 18 du RGPD)
- de recevoir vos données dans un format courant et lisible par machine (art. 20 du RGPD)
- de retirer un consentement à tout moment, pour l'avenir (art. 7, paragraphe 3, du RGPD)
- d'introduire une réclamation auprès d'une autorité de contrôle, notamment dans le pays de l'UE où vous vivez ou travaillez ou où la violation a eu lieu (art. 77 du RGPD) ; en France, la CNIL. [Liste des autorités de l'UE](https://www.edpb.europa.eu/about-edpb/about-edpb/members_en)

**Droit d'opposition (art. 21 du RGPD) :** lorsque nous traitons vos données sur la base de notre intérêt légitime, vous pouvez vous y opposer à tout moment pour des raisons tenant à votre situation particulière. {{#if privacySwitches}}Pour les statistiques d'utilisation et les rapports de plantage, les boutons de Réglages, Confidentialité le font immédiatement. {{/if}}Pour vous opposer, écrivez à {{businessEmail}}.

La plupart des données décrites ici ne sont liées ni à votre nom ni à votre adresse e-mail. Pour retrouver vos données, nous pourrons vous demander des précisions, par exemple la date d'un achat. Nous répondons dans un délai d'un mois.

## Devez-vous fournir des données ?

Non. Vous n'avez à nous fournir aucune donnée personnelle pour utiliser l'application. Sans les données d'achat, nous ne pouvons toutefois pas fournir d'abonnement{{#if auth}}, et sans adresse e-mail ou « Se connecter avec Apple » vous ne pouvez pas créer de compte{{/if}}. Nous ne prenons aucune décision fondée exclusivement sur un traitement automatisé, y compris le profilage, produisant des effets juridiques vous concernant ou vous affectant de manière significative (art. 22 du RGPD).

## Enfants

L'application ne s'adresse pas aux enfants. Elle ne demande sa date de naissance à personne.

Dans certaines régions, par exemple au Texas et en Californie, la loi nous impose de vérifier la tranche d'âge de la personne qui utilise l'application. L'application ne la demande à l'iPhone que dans ces régions. L'iPhone donne uniquement la tranche d'âge liée au compte Apple, par exemple « moins de 13 ans », et jamais la date de naissance. Dans certains pays, il vous demande d'abord s'il peut partager la tranche d'âge. L'application ne l'utilise que pour respecter ces lois, ne l'enregistre pas et ne nous l'envoie pas.

{{#if privacySwitches}}
Si l'iPhone indique que cette personne a moins de 13 ans, l'application ne pose aucune question sur les statistiques d'utilisation et les rapports de plantage et n'envoie ni les unes ni les autres. Elle n'ouvre pas non plus d'elle-même l'offre d'abonnement et ne demande pas de note. Au sujet de cette personne, les entreprises citées dans cette politique ne reçoivent que les autres données décrites plus haut. Au-delà, nous ne collectons sciemment aucune donnée sur des enfants de moins de 13 ans.
{{/if}}
{{#if !privacySwitches}}
Si l'iPhone indique que cette personne a moins de 13 ans, l'application n'ouvre pas d'elle-même l'offre {{appName}} Pro et ne demande pas de note. Au sujet de cette personne, les entreprises citées dans cette politique ne reçoivent que ce qui est décrit plus haut. Au-delà, nous ne collectons sciemment aucune donnée sur des enfants de moins de 13 ans.
{{/if}}

## Utilisateurs hors de l'UE

Si vous vivez au Royaume-Uni, le UK GDPR vous donne les mêmes droits et vous pouvez aussi saisir l'autorité britannique de protection des données. Où que vous viviez, vous pouvez exercer les droits ci-dessus en écrivant à {{businessEmail}}.

## Modifications

Nous mettons à jour cette politique quand l'application, nos prestataires ou la loi changent. La version en vigueur figure toujours sur cette page.
