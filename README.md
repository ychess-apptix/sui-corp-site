# 株式会社翠 コーポレートサイト（3-B2 版・静的HTML）

暖簾デザイン 3-B2（実写の厚手の暖簾を、人が押してくぐる）を元にした、原稿どおり全11ページのサイトです。
計画と写真のプロンプトは `PLAN.md` にあります。

## 見かた
暖簾の動き（WebGL）は、ファイルをダブルクリックして開くと静止画になります。動きを見るときは：

```
powershell -ExecutionPolicy Bypass -File serve.ps1
```
→ ブラウザで http://localhost:8770/ を開く

## 直しかた
- 文章：`src/` の中の HTML を直して、`build.ps1` を実行（ヘッダー・フッターを付けて、同じ名前のページを作り直します）。
  ```
  powershell -ExecutionPolicy Bypass -File build.ps1
  ```
- 見た目：`assets/site.css`
- 暖簾：`assets/noren.js`（トップの3枚と下層ページの短い暖簾）、`assets/cloth.js`（布の計算。noren-variants.html の 3-B2 と同じもの）

## ページ
| ファイル | ページ |
|---|---|
| index.html | トップ（暖簾の入口 → 3つの事業） |
| company/index.html | 事業部 |
| company/message.html | トップメッセージ・沿革 |
| company/overview.html | 会社概要（表・地図） |
| service/index.html | サービス一覧 |
| service/wholesale.html | 酒類卸売事業 |
| service/ec.html | 酒販ECサイト運営事業 |
| service/ec-support.html | ECサイト構築支援サービス |
| recruit/index.html | 採用情報 |
| contact/index.html | お問い合わせ（フォームは見た目だけ、送信先なし） |
| privacy/index.html | プライバシーポリシー |

## 写真（img/）
| ファイル | 作り方 | 使っている場所 |
|---|---|---|
| who-we-are.webp | Gemini（P01） | トップ Who We Are |
| wholesale.webp | Gemini（P02） | トップ・サービス一覧・卸売ページ |
| ec-packing.jpg | ChatGPT（P03、CI見本とロゴを添付） | トップ・事業部・EC・ほか |
| ec-support.webp | Gemini（P04） | トップ・事業部・EC構築支援 |
| kura.webp | Gemini（P06） | 事業部・卸売の強み・採用 |
| warehouse.jpg | ChatGPT（P07、CI見本とロゴを添付） | ECのメンバー |
| tasting.webp | Gemini（P08） | サービス一覧・卸売のメンバー・採用 |
| message.webp | Gemini（P09） | トップメッセージ |
| team.webp | Gemini（P10、CI-08を参考に添付。ノートPCのロゴを消す修正済み） | 事業部・EC構築支援の強み |
| recruit.webp | Gemini（P11） | 採用・CTA |
| pop.webp | Gemini（P13） | 担当者の声 |
| ec-home.webp | Gemini（P15） | サービス一覧・ECページ |
| real-front / real-plate / real-inside.jpg | 3-B2 の暖簾写真 | トップの暖簾 |
| ci-08-office-entrance.jpg / ci-06-stationery.jpg | CI 見本 | 会社概要・お問い合わせ |

写真はすべて AI で作ったイメージです（フッターに「写真はイメージです（AIで作成）」と表示）。

## WordPress に移すとき
竹間さんが v2011（suiazabu.com/wp/）でテーマにするときは、`src/` の各ページがそのまま固定ページの中身になり、
build.ps1 の `$head` と `$foot` が header.php・footer.php にあたります。お問い合わせは Contact Form 7 などでメール送信をつないでください。
