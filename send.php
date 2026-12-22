<?php
$destinataire = 'dmum.falc@gmail.com';

header('Content-Type: application/json');

// Refuser les requêtes qui ne viennent pas du formulaire
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false]);
    exit;
}

// Piège anti-bot : un humain ne remplit jamais ce champ
if (!empty($_POST['website'])) {
    echo json_encode(['success' => true]);
    exit;
}

/* Turnstile désactivé en attendant l'upload du secret
// Vérifie le captcha Turnstile (secret hors du repo, à la racine du FTP)
$secret = trim(@file_get_contents(__DIR__ . '/../turnstile_secret.txt'));
$ch = curl_init('https://challenges.cloudflare.com/turnstile/v0/siteverify');
curl_setopt_array($ch, [
    CURLOPT_POST           => true,
    CURLOPT_POSTFIELDS     => ['secret' => $secret, 'response' => $_POST['cf-turnstile-response'] ?? ''],
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT        => 5,
]);
$verif = json_decode(curl_exec($ch), true);
if (empty($verif['success'])) {
    echo json_encode(['success' => false]);
    exit;
}
*/

// Récupération et nettoyage des champs
function nettoyer($str) {
    return strip_tags(trim($str));
}

$prenom       = nettoyer($_POST['prenom']       ?? '');
$nom          = nettoyer($_POST['nom']          ?? '');
$organisation = nettoyer($_POST['organisation'] ?? '');
$email        = filter_var(trim($_POST['email'] ?? ''), FILTER_SANITIZE_EMAIL);
$sujet        = nettoyer($_POST['sujet']        ?? '');
$message      = nettoyer($_POST['message']      ?? '');
// Rejette les messages contenant un lien
if (preg_match('~https?://|www\.~i', $message)) {
    echo json_encode(['success' => false]);
    exit;
}

// Vérifications minimales
if (empty($prenom) || empty($nom) || empty($message) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'error' => 'Champs manquants ou invalides']);
    exit;
}

// Construction du mail
$objet = "Nouveau contact pour un projet — $prenom $nom";

$corps  = "Nouveau message reçu via le formulaire de contact.\n\n";
$corps .= "────────────────────────\n";
$corps .= "Prénom       : $prenom\n";
$corps .= "Nom          : $nom\n";
$corps .= "Email        : $email\n";
if ($organisation) {
$corps .= "Organisation : $organisation\n";
}
if ($sujet) {
$corps .= "Type projet  : $sujet\n";
}
$corps .= "────────────────────────\n\n";
$corps .= "Message :\n$message\n";

// En-têtes mail
$headers  = "From: noreply@" . $_SERVER['HTTP_HOST'] . "\r\n";
$headers .= "Reply-To: $email\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
$headers .= "X-Mailer: PHP/" . phpversion();

// Envoi
$envoi = mail($destinataire, $objet, $corps, $headers);

echo json_encode(['success' => $envoi]);
