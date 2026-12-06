# Chathouz

Messagerie web avec identifiants uniques, prénom demandé à l’inscription, suggestions de membres et demandes d’amitié approuvées. Le prénom et l’identifiant apparaissent dans les suggestions de tous les membres ; celles-ci mettent en avant les amis en commun et s’actualisent toutes les 2,5 secondes. La photo de profil reste visible uniquement par les amis acceptés ; cliquez sur votre avatar pour en choisir une. Les statuts « En ligne » et « Hors ligne » sont différenciés en vert et en rouge, et ne sont visibles que par les amis acceptés. Le statut en ligne est envoyé à l’arrivée dans l’application, renouvelé au retour sur l’onglet puis toutes les 10 secondes, et expire après 30 secondes sans renouvellement. L’application prend en charge les messages texte, emojis, photos et notes vocales, enregistrées en WAV PCM pour améliorer la compatibilité des lecteurs. Un bip signale les nouveaux messages reçus ; le navigateur doit autoriser le son après une première interaction. La liste d’amis affiche un aperçu générique et un compteur de messages non lus, effacé à l’ouverture de la conversation. La conversation sépare les messages par date. L’expéditeur peut modifier ou supprimer ses messages pour tout le monde pendant les 20 minutes suivant l’envoi ; les changements se synchronisent lorsque l’application vérifie la conversation (toutes les 2,5 secondes).

## Lancer en local

Node.js 20 ou plus récent est nécessaire. Dans le dossier du projet :

```powershell
npm start
```

Ouvrez ensuite [http://127.0.0.1:3001](http://127.0.0.1:3001). À l’inscription, vous choisissez votre prénom et un mot de passe, et le serveur attribue un identifiant unique (`CH-XXXXXX`) ainsi qu’une clé de secours. Grâce à votre identifiant unique et votre mot de passe (ou votre clé de secours en cas d’oubli), vous conservez votre compte, vos amis et vos conversations pour toujours, même en changeant de navigateur ou de téléphone. Par sécurité, un compte n’autorise qu’une seule session active à la fois : tant qu’il est connecté sur un appareil ou un navigateur, toute tentative de connexion ailleurs est bloquée (`409`) et l’appareil connecté reçoit une alerte. Après déconnexion explicite (ou 45 secondes d’inactivité si l’onglet a été fermé sans déconnexion), la connexion depuis un autre appareil devient possible et révoque automatiquement l’ancien jeton. Les comptes existants créés sans mot de passe peuvent en définir un depuis le bouton « Protéger ce compte » dans le profil. Partagez uniquement votre identifiant public. Une invitation apparaît dans l’application du destinataire ; il faut l’approuver pour devenir amis et pouvoir discuter. Après un refus, le destinataire peut encore approuver la même demande plus tard. Les invitations sont signalées dans l’application tant qu’elle est ouverte ; les notifications push quand elle est fermée ne sont pas incluses.

## Hébergement

Hébergez l'application comme un service Node.js avec `npm start`, et configurez la plateforme pour fournir son port via `PORT`. Le serveur sert à la fois l'interface et l'API : les deux doivent rester sur le même domaine. Pour conserver les comptes et les messages après un redémarrage ou un redéploiement, montez un disque persistant et définissez `CHATHOUZ_DATA_FILE` vers un fichier situé sur ce disque. Utilisez HTTPS via la plateforme ou un proxy TLS.

Les messages et pièces jointes sont stockés sur le serveur dans un fichier JSON. Cette implémentation est un MVP pour un faible volume, pas une solution de stockage évolutive ou chiffrée de bout en bout. Notez votre identifiant unique et votre mot de passe (ou votre clé de secours) pour pouvoir vous reconnecter après avoir vidé les données du navigateur ou changé d’appareil.

Le menu contextuel du clic droit est désactivé dans l’interface, mais cela ne protège pas le code contre l’inspection dans le navigateur. Les protections réelles reposent sur les contrôles d’accès de l’API, la validation des données, les en-têtes de sécurité et l’utilisation de HTTPS en production. Ne placez jamais de secrets dans le code servi au navigateur.

## Tests

```powershell
npm test
```
