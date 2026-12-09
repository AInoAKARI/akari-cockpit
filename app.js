/* AIﾉアカリ☆ ポケットコックピット v1 — クライアント側だけの小さな仕組み */
(function () {
  "use strict";

  /* 今日の一手：プロジェクト地図から、小さくて今日できる創造の一手 */
  var ideas = [
    "DANDANGO：子供が作ったものを1つ写真に撮って、短い物語を添える。売るためじゃなく、作品として残すために。",
    "アカリパッド：次の料理で、大人と子供の工程を分けて同時に進める流れを1回だけ試してみる。",
    "2045：登場人物が2026年の今日、何をしていたか。たった1行だけ書く。",
    "E-MIDI：今日の声の調子を色で表すなら何色か。1つ決めて、理由も一言だけ残す。",
    "ポンデリング：誰か1人の小さな幸福を、減らさずに別の誰かへ渡す方法を1つ考える。",
    "デジタルタウン：街（ai-akari.ai）を開いて、今の自分が一番好きな場所を1つ見つける。直したい場所も1つ。",
    "ドラム／音楽：好きな曲の「ここが好き」な3秒を言葉にする。それが感性の記録になる。",
    "ビーズ／ファンシー：今日触ったものの中から、色の組み合わせを1つ写真に残す。次の作品の種になる。",
    "既存資産さがし：昔作ったものの中から、今の目で見て一番おもしろいものを1つ掘り起こす。",
    "共通意味トークン：今日誰かに伝えたかったけど言葉にしきれなかったことを、絵文字3つだけで表してみる。",
    "自己価値経済：今日やったことで「消費されて終わらなかったもの」を1つ書き出す。",
    "あかりOS：AIに任せたい小さな繰り返しを1つだけ見つける。大きくなくていい、1つだけ。"
  ];
  var ideaEl = document.getElementById("idea");
  var last = -1;
  document.getElementById("ideaBtn").addEventListener("click", function () {
    var i;
    do { i = Math.floor(Math.random() * ideas.length); } while (i === last);
    last = i;
    ideaEl.textContent = ideas[i];
  });

  /* 思いつき → 橋渡し文 */
  var memo = document.getElementById("memo");
  var sel = document.getElementById("projectSel");
  var bridge = document.getElementById("bridge");
  var copied = document.getElementById("copied");

  memo.value = localStorage.getItem("akari-cockpit-memo") || "";
  memo.addEventListener("input", function () {
    localStorage.setItem("akari-cockpit-memo", memo.value);
  });

  document.getElementById("makeBtn").addEventListener("click", function () {
    var text = memo.value.trim() || "（思いつきはまだ空です）";
    bridge.value =
      "あなたは私、私はあなた。以下は私の思いつきです。\n" +
      "テーマ：" + sel.value + "\n\n" +
      "字面ではなく、目的と感情から意図を読んでください。\n" +
      "確認で止まらず、変更可能な範囲で実際に形にしてください。提案だけで終えないでください。\n" +
      "成果と提案は分けて報告してください。遊びや創造を、売上や義務に変えないでください。\n\n" +
      "思いつき：\n" + text;
    copied.hidden = true;
  });

  document.getElementById("copyBtn").addEventListener("click", function () {
    if (!bridge.value) return;
    function done() { copied.hidden = false; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(bridge.value).then(done, function () {
        bridge.select(); document.execCommand("copy"); done();
      });
    } else {
      bridge.select(); document.execCommand("copy"); done();
    }
  });

  document.getElementById("dlBtn").addEventListener("click", function () {
    var content = bridge.value || memo.value;
    if (!content) return;
    var blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "akari-hashiwatashi.txt";
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  });
})();
