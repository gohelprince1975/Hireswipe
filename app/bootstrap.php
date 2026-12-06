<?php
if (session_status() === PHP_SESSION_NONE) session_start();
require_once __DIR__.'/../config/database.php';
function e($v){ return htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8'); }
function redirect($to){ header('Location: '.$to); exit; }
function user(){ return $_SESSION['user'] ?? null; }
function require_login(){ if(!user()) redirect('index.php?page=login'); }
function csrf(){ if(empty($_SESSION['csrf'])) $_SESSION['csrf']=bin2hex(random_bytes(32)); return $_SESSION['csrf']; }
function verify_csrf(){ if($_SERVER['REQUEST_METHOD']==='POST' && !hash_equals($_SESSION['csrf']??'', $_POST['csrf']??'')){ http_response_code(419); exit('Your session expired. Please go back and try again.'); } }
function flash($msg=null){ if($msg!==null){$_SESSION['flash']=$msg;return;} $m=$_SESSION['flash']??'';unset($_SESSION['flash']);return $m; }
function db_one($sql,$params=[]){global $pdo;$s=$pdo->prepare($sql);$s->execute($params);return $s->fetch();}
function db_all($sql,$params=[]){global $pdo;$s=$pdo->prepare($sql);$s->execute($params);return $s->fetchAll();}
function db_exec($sql,$params=[]){global $pdo;$s=$pdo->prepare($sql);return $s->execute($params);}
function active_role(){return $_SESSION['role']??(user()['active_role']??'job_seeker');}
function require_role($role){require_login();if(active_role()!==$role){flash('Please switch to the correct account role.');redirect('index.php');}}
function upload_file($field,$folder,$allowed,$maxBytes){
    if(empty($_FILES[$field]['name'])) return null;
    $f=$_FILES[$field]; if($f['error']!==UPLOAD_ERR_OK || $f['size']>$maxBytes) throw new RuntimeException('The selected file is too large or could not be uploaded.');
    $mime=(new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']); if(!in_array($mime,$allowed,true)) throw new RuntimeException('Please upload a valid file type.');
    $ext=pathinfo($f['name'],PATHINFO_EXTENSION);$name=bin2hex(random_bytes(16)).'.'.strtolower($ext);$dir=__DIR__.'/../public/uploads/'.$folder;
    if(!is_dir($dir))mkdir($dir,0755,true);if(!move_uploaded_file($f['tmp_name'],$dir.'/'.$name))throw new RuntimeException('File upload failed.');return 'uploads/'.$folder.'/'.$name;
}
function notify($uid,$role,$title,$message,$type='general'){db_exec('INSERT INTO notifications(user_id,role,title,message,type) VALUES(?,?,?,?,?)',[$uid,$role,$title,$message,$type]);}
function create_interview($jobId,$employerId,$seekerId){
    $exists=db_one('SELECT id FROM interviews WHERE job_id=? AND employer_id=? AND seeker_id=?',[$jobId,$employerId,$seekerId]);
    if($exists)return;
    $link='https://meet.jit.si/HireSwipe-'.bin2hex(random_bytes(6));
    db_exec('INSERT INTO interviews(job_id,employer_id,seeker_id,meeting_url,status) VALUES(?,?,?,? ,\'scheduled\')',[$jobId,$employerId,$seekerId,$link]);
    notify($employerId,'employer','Interview scheduled','A mutual match has been made. Open your Interviews tab.','interview');
    notify($seekerId,'job_seeker','Interview scheduled','A mutual match has been made. Open your Interviews tab.','interview');
}
