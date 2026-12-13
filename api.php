<?php
/* Saves website changes on PHP hosting such as Truehost. On GitHub Pages this file is not used. */
const DEFAULT_HASH = '957ce7bedf39501e20e1ce28e76b7497f576c5316917c74fe4fab3bd2061711d';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
$root = __DIR__;
function out($d, $code = 200) { http_response_code($code); echo json_encode($d); exit; }
function fail($msg, $err = 'error', $code = 400) { out(['ok' => false, 'error' => $err, 'message' => $msg], $code); }
function pbk($pw) { return hash_pbkdf2('sha256', $pw, 'mwea-admin', 150000, 64); }
function write_file($path, $data) {
  $tmp = $path . '.tmp';
  if (file_put_contents($tmp, $data, LOCK_EX) === false || !rename($tmp, $path))
    fail('The server cannot write files. In cPanel set the website folder permission to 755.', 'write', 500);
}
if ($_SERVER['REQUEST_METHOD'] === 'GET') out(['ok' => true, 'app' => 'mwea']);

$host = strtolower(explode(':', $_SERVER['HTTP_HOST'] ?? '')[0]);
$https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
if (!$https && $host !== 'localhost' && $host !== '127.0.0.1')
  fail('Open the admin page with https:// (turn on the free SSL in cPanel).', 'https', 403);

$in = json_decode(file_get_contents('php://input'));
if (!$in || !isset($in->action, $in->password)) fail('Bad request.');

/* slow down password guessing: 10 wrong tries locks sign-in for 15 minutes */
$lockFile = "$root/login-attempts.php";
$tries = is_file($lockFile) ? (include $lockFile) : [];
$tries = array_values(array_filter((array)$tries, fn($t) => $t > time() - 900));
if (count($tries) >= 10) fail('Too many wrong passwords. Wait 15 minutes.', 'locked', 429);
$pwFile = "$root/password.php";
$stored = is_file($pwFile) ? (include $pwFile) : DEFAULT_HASH;
if (!hash_equals($stored, pbk((string)$in->password))) {
  $tries[] = time();
  @file_put_contents($lockFile, '<?php return ' . var_export($tries, true) . ';', LOCK_EX);
  sleep(1);
  fail('Wrong password.', 'password', 401);
}
$isDefault = hash_equals(DEFAULT_HASH, $stored);
$contentFile = "$root/content.js";
function rev($f) { clearstatcache(); return is_file($f) ? md5_file($f) : ''; }
function read_content($f) {
  $s = (string)@file_get_contents($f);
  $a = strpos($s, '{'); $b = strrpos($s, '}');
  return ($a === false || $b === false) ? null : json_decode(substr($s, $a, $b - $a + 1));
}

switch ($in->action) {
  case 'login': out(['ok' => true, 'mustChange' => $isDefault]);
  case 'get': out(['ok' => true, 'data' => read_content($contentFile), 'rev' => rev($contentFile)]);
  case 'changepw':
    $new = (string)($in->next ?? '');
    if (strlen($new) < 8 || pbk($new) === DEFAULT_HASH) fail('Choose a new password of at least 8 characters.');
    write_file($pwFile, "<?php return '" . pbk($new) . "';\n");
    out(['ok' => true]);
}
if ($isDefault) fail('Change the starting password first. Then your changes save to the website.', 'change-password', 403);

if ($in->action === 'upload') {
  if (!preg_match('#^data:image/(jpeg|png|webp);base64,#', (string)($in->image ?? ''), $m)) fail('That file is not a picture.');
  $bytes = base64_decode(substr($in->image, strlen($m[0])), true);
  if ($bytes === false || strlen($bytes) > 5000000 || !@getimagesizefromstring($bytes)) fail('That picture is damaged or too large.');
  $dir = "$root/images/uploads";
  if (!is_dir($dir) && !mkdir($dir, 0755, true)) fail('The server cannot create the uploads folder.', 'write', 500);
  $name = substr(hash('sha256', $bytes), 0, 16) . '.' . ($m[1] === 'jpeg' ? 'jpg' : $m[1]);
  write_file("$dir/$name", $bytes);
  out(['ok' => true, 'path' => "images/uploads/$name"]);
}
if ($in->action === 'save') {
  $d = $in->data ?? null;
  if (!is_object($d) || !isset($d->settings) || !is_array($d->banners ?? null)) fail('The content is not complete.');
  if (empty($in->force) && ($in->rev ?? '') !== rev($contentFile)) fail('The website was changed from another device.', 'conflict', 409);
  unset($d->settings->admin_hash);
  $json = json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
  if ($json === false) fail('The content could not be saved.');
  if (is_file($contentFile)) @copy($contentFile, "$root/content.backup.js");
  write_file($contentFile, "// All website text, pictures and contacts. Saved by the admin panel.\nwindow.CONTENT = $json;\n");
  out(['ok' => true, 'rev' => rev($contentFile)]);
}
fail('Unknown action.');
