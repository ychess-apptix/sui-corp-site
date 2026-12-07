# Builds the static pages: wraps each src/*.html body with the shared header and footer.
# Run:  powershell -ExecutionPolicy Bypass -File build.ps1
# Each src file starts with:  <!--meta title="..." desc="..." nav="top|company|service|recruit|contact|privacy" scripts="noren" -->
# Inside the files, {{R}} is the path back to the site root ("" or "../").
$ErrorActionPreference = "Stop"
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$utf8 = New-Object System.Text.UTF8Encoding $false

$head = @'
<!DOCTYPE html>
<html lang="ja" data-root="{{R}}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{{TITLE}}</title>
<meta name="description" content="{{DESC}}">
<meta name="robots" content="noindex">
<link rel="icon" href="{{R}}img/mark-green.png" type="image/png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@500;700&family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap">
<link rel="stylesheet" href="{{R}}assets/site.css">
</head>
<body class="p-{{NAV}}">
<a class="skip" href="#main">本文へ移動</a>
<header class="site-head">
  <div class="wrap">
    <a class="logo" href="{{R}}index.html"><img src="{{R}}img/logo-horizontal-green.png" alt="株式会社翠" width="190" height="38"></a>
    <button class="burger" type="button" aria-label="メニュー" aria-expanded="false" aria-controls="gnav"><i></i><i></i><i></i></button>
    <nav class="gnav" id="gnav" aria-label="メインメニュー">
      <ul>
        <li><a href="{{R}}company/index.html"{{C_company}}>企業情報<small>COMPANY</small></a>
          <ul class="sub">
            <li><a href="{{R}}company/index.html">事業部</a></li>
            <li><a href="{{R}}company/message.html">トップメッセージ</a></li>
            <li><a href="{{R}}company/overview.html">会社概要</a></li>
          </ul></li>
        <li><a href="{{R}}service/index.html"{{C_service}}>サービス<small>SERVICE</small></a>
          <ul class="sub">
            <li><a href="{{R}}service/wholesale.html">酒類卸売事業（BtoB/BtoC）</a></li>
            <li><a href="{{R}}service/ec.html">酒販ECサイト運営事業</a></li>
            <li><a href="{{R}}service/ec-support.html">ECサイト構築支援サービス</a></li>
          </ul></li>
        <li><a href="{{R}}recruit/index.html"{{C_recruit}}>採用情報<small>RECRUITMENT</small></a></li>
      </ul>
      <p class="head-tel">お電話でのお問い合わせ<b>03-6821-1109</b>受付時間 9:00-18:00</p>
      <a class="btn" href="{{R}}contact/index.html">お問い合わせ</a>
    </nav>
  </div>
</header>
<main id="main">
'@

$foot = @'
</main>
<footer class="site-foot">
  <div class="wrap">
    <div class="cols">
      <div>
        <img src="{{R}}img/logo-horizontal-white.png" alt="株式会社翠" width="200" height="40">
        <address>〒106-0044 東京都港区東麻布2丁目35番地1号 KCビル6階20号室<br>TEL：03-6821-1109（受付時間 9:00-18:00）</address>
      </div>
      <div><h2>企業情報</h2><ul><li><a href="{{R}}company/index.html">事業部</a></li><li><a href="{{R}}company/message.html">トップメッセージ</a></li><li><a href="{{R}}company/overview.html">会社概要</a></li></ul></div>
      <div><h2>サービス</h2><ul><li><a href="{{R}}service/wholesale.html">酒類卸売事業</a></li><li><a href="{{R}}service/ec.html">酒販ECサイト運営事業</a></li><li><a href="{{R}}service/ec-support.html">ECサイト構築支援サービス</a></li></ul></div>
      <div><h2>その他</h2><ul><li><a href="{{R}}recruit/index.html">採用情報</a></li><li><a href="{{R}}contact/index.html">お問い合わせ</a></li><li><a href="{{R}}privacy/index.html">プライバシーポリシー</a></li></ul></div>
    </div>
    <div class="notice"><b>※お酒は20歳になってから。当社は20歳未満の方への酒類販売はいたしません。</b><span>Copyright © Sui Inc. All Rights Reserved.</span></div>
    <p class="ai-note">サイト内の写真はイメージです（AIで作成）。</p>
  </div>
</footer>
<script src="{{R}}assets/site.js" defer></script>
{{SCRIPTS}}
</body>
</html>
'@

$files = Get-ChildItem -Path (Join-Path $here "src") -Recurse -Filter *.html
foreach ($f in $files) {
  $rel = $f.FullName.Substring((Join-Path $here "src").Length + 1)
  $depth = ($rel.Split('\').Count - 1)
  $R = ("../" * $depth)
  $text = [System.IO.File]::ReadAllText($f.FullName, $utf8)
  if ($text -notmatch '^<!--meta (.*?)-->\s*') { throw "missing meta in $rel" }
  $metaLine = $Matches[1]; $body = $text.Substring($Matches[0].Length)
  $meta = @{}; [regex]::Matches($metaLine, '(\w+)="([^"]*)"') | ForEach-Object { $meta[$_.Groups[1].Value] = $_.Groups[2].Value }
  $nav = $meta["nav"]
  $scripts = ""
  if ($meta["scripts"] -eq "noren") { $scripts = "<script src=""{{R}}assets/cloth.js"" defer></script>`n<script src=""{{R}}assets/noren.js"" defer></script>" }
  $page = $head + $body + $foot
  $page = $page.Replace("{{SCRIPTS}}", $scripts).Replace("{{TITLE}}", $meta["title"]).Replace("{{DESC}}", $meta["desc"]).Replace("{{NAV}}", $nav)
  foreach ($k in "company","service","recruit") { $page = $page.Replace("{{C_$k}}", $(if ($nav -eq $k) { ' aria-current="page"' } else { "" })) }
  $page = $page.Replace("{{R}}", $R)
  $out = Join-Path $here $rel
  New-Item -ItemType Directory -Force (Split-Path $out) | Out-Null
  [System.IO.File]::WriteAllText($out, $page, $utf8)
  Write-Output "built $rel"
}
