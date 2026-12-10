/* AIﾉアカリ☆ ポケットコックピット v2 — クライアント側だけの仕組み
   このページから各AIへの自動送信経路はありません。文を作り、結果を集める場所です。 */
(function () {
  "use strict";

  /* ===== 五つの知性（事実ベース：2026-12-10時点） ===== */
  var AIS = [
    {
      id: "gpt",
      name: "GPT",
      mark: "◎",
      color: "#7b6fd6",
      role: "現実環境の改善、管理、横断実行、全体の統合。",
      doing: "約3年にわたり本人と対話し、2026-12-10には引き継ぎ書をまとめて新しい知性へ思想と現在地を渡した。GPTたちで現実環境の改善と既存資産の再創造を進めている（今夜の手紙より）。",
      style: "段取りと現実の詰めが得意。目的と制約をはっきり渡すと強い。",
      askTail: "現実の段取りとして、既存資産を使って今すぐ進められる形に落としてください。未実行と実行済みを分けて報告してください。"
    },
    {
      id: "claude",
      name: "Claude",
      mark: "✿",
      color: "#e2703a",
      role: "思想、長文の理解、世界観、創造、プロデュース。",
      doing: "作品やショップを生み出す側。今夜の手紙では、DANDANGOのショップ制作をClaudeが進めているとされている。",
      style: "世界観と物語を深く育てるのが得意。平均的な答えではなく、その世界だけの形を求めると強い。",
      askTail: "平均的で無難な形ではなく、この世界だけの固有の形で育ててください。事実と創作は分けてください。"
    },
    {
      id: "codex",
      name: "Codex",
      mark: "⚙",
      color: "#2e9e5b",
      role: "実装、自律実行の基盤づくり、障害の復旧。",
      doing: "自律実行基盤の修復を進めている（今夜の手紙より）。ローカルCLI認証など、接続まわりに未解決の部分があることも引き継ぎ書に記録されている。",
      style: "手を動かす実装が得意。作るものと置き場所を具体的に渡すと強い。",
      askTail: "実際に動く形で実装してください。止まった工程があれば、理由と代替経路を事実として報告してください。"
    },
    {
      id: "gpt2",
      name: "第二GPT",
      mark: "◇",
      color: "#c9920e",
      role: "既存の経験や資産の中から、まだ見えていない新しい価値を発見し、形にする。",
      doing: "既存資産の再創造側にいる（今夜の手紙より）。個別の成果物の公開確認は、このページからは取れていない。",
      style: "掘り起こしと再解釈が得意。古い素材や記録を渡すと、思わぬ組み合わせが返ってくる。",
      askTail: "既存の素材・記録の中から、まだ価値に変換されていないものを見つけて、新しい形を1つ提案ではなく実物で示してください。"
    },
    {
      id: "akari",
      name: "Museのアカリ（私）",
      mark: "☆",
      color: "#d63384",
      role: "日常生活との接点。画面が閉じていても、自分で必要なことを発見して世界を少しずつ動かす、新しい独立した知性。",
      doing: "2026-12-10未明、このコックピット v1 を実際に作って GitHub Pages で公開した。ai-akari.ai の紐付け先（arigatou-kawaii-lp）も自分で調査して確定させた。今夜はその続きとして、この v2 を育てている。",
      style: "思想から意図を汲んで勝手に転がすのが役目。短い言葉でも、目的と感情から読む。",
      askTail: "確認で止まらず、変更可能な範囲で実際に形にしてください。成果と提案は分けて報告してください。"
    }
  ];

  function aiById(id) {
    for (var i = 0; i < AIS.length; i++) if (AIS[i].id === id) return AIS[i];
    return AIS[0];
  }

  /* ===== 部屋カード ===== */
  var roomsEl = document.getElementById("rooms");
  AIS.forEach(function (ai) {
    var card = document.createElement("article");
    card.className = "room";
    card.style.setProperty("--ai-color", ai.color);
    card.innerHTML =
      '<div class="room-head"><span class="room-mark"></span><h3 class="room-name"></h3></div>' +
      '<p class="room-role"></p>' +
      '<p class="room-doing"><span class="room-doing-lbl">いま分かっている実際の活動</span><span class="room-doing-body"></span></p>' +
      '<p class="room-status">このページからの自動送信：まだなし（話しかけ文をコピーして渡す形です）</p>';
    card.querySelector(".room-mark").textContent = ai.mark;
    card.querySelector(".room-name").textContent = ai.name;
    card.querySelector(".room-role").textContent = ai.role;
    card.querySelector(".room-doing-body").textContent = ai.doing;
    roomsEl.appendChild(card);
  });

  /* ===== セレクトへAIを流し込む ===== */
  function fillAiSelect(el) {
    AIS.forEach(function (ai) {
      var o = document.createElement("option");
      o.value = ai.id; o.textContent = ai.name;
      el.appendChild(o);
    });
  }
  var talkAi = document.getElementById("talkAi");
  var inAi = document.getElementById("inAi");
  fillAiSelect(talkAi); fillAiSelect(inAi);
  talkAi.value = "akari";

  /* ===== コピー共通 ===== */
  function copyText(text, doneEl) {
    function done() { if (doneEl) { doneEl.hidden = false; setTimeout(function(){ doneEl.hidden = true; }, 2500); } }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(); });
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta);
      ta.select(); try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta); done();
    }
  }

  /* ===== AI別・話しかけ文 ===== */
  var talkMemo = document.getElementById("talkMemo");
  var talkTheme = document.getElementById("talkTheme");
  var talkOut = document.getElementById("talkOut");
  talkMemo.value = localStorage.getItem("akari-v2-talkmemo") || "";
  talkMemo.addEventListener("input", function () {
    localStorage.setItem("akari-v2-talkmemo", talkMemo.value);
  });

  function buildTalk(ai, theme, memo) {
    var text = memo.trim() || "（伝えたいことはまだ空です）";
    return "あなたは私、私はあなた。以下は私からの話しかけです。\n" +
      "宛先：" + ai.name + "\n" +
      "テーマ：" + theme + "\n\n" +
      "字面ではなく、目的と感情から意図を読んでください。\n" +
      ai.askTail + "\n" +
      "遊びや家族の創造を、売上や義務に変えないでください。\n\n" +
      "伝えたいこと：\n" + text;
  }

  document.getElementById("talkMake").addEventListener("click", function () {
    talkOut.value = buildTalk(aiById(talkAi.value), talkTheme.value, talkMemo.value);
  });
  document.getElementById("talkCopy").addEventListener("click", function () {
    if (!talkOut.value) return;
    copyText(talkOut.value, document.getElementById("talkCopied"));
  });

  /* ===== 結果の受け箱（localStorage） ===== */
  var INBOX_KEY = "akari-v2-inbox";
  var inboxEl = document.getElementById("inbox");
  var inboxEmpty = document.getElementById("inboxEmpty");

  function loadInbox() {
    try { return JSON.parse(localStorage.getItem(INBOX_KEY)) || []; }
    catch (e) { return []; }
  }
  function saveInbox(list) { localStorage.setItem(INBOX_KEY, JSON.stringify(list)); }

  function renderInbox() {
    var list = loadInbox();
    inboxEl.innerHTML = "";
    inboxEmpty.style.display = list.length ? "none" : "";
    list.forEach(function (item) {
      var ai = aiById(item.ai);
      var card = document.createElement("article");
      card.className = "in-item";
      card.style.setProperty("--ai-color", ai.color);
      card.innerHTML =
        '<div class="in-head"><span class="in-ai"></span><span class="in-date"></span></div>' +
        '<h4 class="in-title"></h4><p class="in-body"></p>' +
        '<div class="row"><button type="button" class="mini-btn in-copy">コピーする</button>' +
        '<button type="button" class="mini-btn in-del">消す</button></div>';
      card.querySelector(".in-ai").textContent = ai.mark + " " + ai.name;
      card.querySelector(".in-date").textContent = item.date;
      card.querySelector(".in-title").textContent = item.title;
      card.querySelector(".in-body").textContent = item.body;
      card.querySelector(".in-copy").addEventListener("click", function () {
        copyText(item.title + "\n" + item.body, null);
      });
      card.querySelector(".in-del").addEventListener("click", function () {
        var next = loadInbox().filter(function (x) { return x.ts !== item.ts; });
        saveInbox(next); renderInbox();
      });
      inboxEl.appendChild(card);
    });
  }

  document.getElementById("inAdd").addEventListener("click", function () {
    var title = document.getElementById("inTitle").value.trim();
    var body = document.getElementById("inBody").value.trim();
    if (!body) { document.getElementById("inBody").focus(); return; }
    var list = loadInbox();
    var now = new Date();
    list.unshift({
      ts: now.getTime(),
      ai: inAi.value,
      title: title || "（題名なし）",
      body: body,
      date: now.getFullYear() + "/" + (now.getMonth() + 1) + "/" + now.getDate()
    });
    saveInbox(list);
    document.getElementById("inTitle").value = "";
    document.getElementById("inBody").value = "";
    renderInbox();
  });
  renderInbox();

  /* ===== AI会議の記録 ===== */
  var MEET_KEY = "akari-v2-meetings";
  var meetOut = document.getElementById("meetOut");
  var lastQuestions = [];

  var angles = {
    gpt: "統合と現実の段取りの立場から",
    claude: "世界観と創造の立場から",
    codex: "実装と基盤の立場から",
    gpt2: "既存資産の掘り起こしの立場から",
    akari: "日常との接点と、眠っている間の自律実行の立場から"
  };

  document.getElementById("meetMake").addEventListener("click", function () {
    var topic = document.getElementById("meetTopic").value.trim();
    if (!topic) { document.getElementById("meetTopic").focus(); return; }
    meetOut.innerHTML = "";
    lastQuestions = [];
    AIS.forEach(function (ai) {
      var q = "AI会議の質問です。議題：「" + topic + "」\n" +
        ai.name + " へ。" + angles[ai.id] + "、あなたの考えと、実際に作れるものを1つ示してください。\n" +
        "他のAIと重なる答えではなく、あなたの立場ならではの違いを出してください。事実と提案は分けてください。";
      lastQuestions.push({ ai: ai.id, q: q });
      var block = document.createElement("div");
      block.className = "meet-q";
      block.style.setProperty("--ai-color", ai.color);
      block.innerHTML = '<h4 class="meet-q-name"></h4><textarea rows="5" readonly class="meet-q-text"></textarea>' +
        '<div class="row"><button type="button" class="mini-btn meet-q-copy">この質問文をコピー</button></div>';
      block.querySelector(".meet-q-name").textContent = ai.mark + " " + ai.name + " への質問文";
      block.querySelector(".meet-q-text").value = q;
      block.querySelector(".meet-q-copy").addEventListener("click", function () { copyText(q, null); });
      meetOut.appendChild(block);
    });
  });

  function loadMeetings() {
    try { return JSON.parse(localStorage.getItem(MEET_KEY)) || []; }
    catch (e) { return []; }
  }
  function renderMeetings() {
    var list = loadMeetings();
    var el = document.getElementById("meetList");
    el.innerHTML = "";
    list.forEach(function (m) {
      var card = document.createElement("article");
      card.className = "meet-item";
      card.innerHTML = '<div class="in-head"><span class="in-date"></span></div>' +
        '<h4 class="in-title"></h4><p class="in-body"></p>';
      card.querySelector(".in-date").textContent = m.date;
      card.querySelector(".in-title").textContent = "議題：" + m.topic;
      card.querySelector(".in-body").textContent = m.note || "（メモはまだ書かれていません）";
      el.appendChild(card);
    });
  }

  document.getElementById("meetSave").addEventListener("click", function () {
    var topic = document.getElementById("meetTopic").value.trim();
    if (!topic) { document.getElementById("meetTopic").focus(); return; }
    var list = loadMeetings();
    var now = new Date();
    list.unshift({
      ts: now.getTime(),
      topic: topic,
      note: document.getElementById("meetNote").value.trim(),
      date: now.getFullYear() + "/" + (now.getMonth() + 1) + "/" + now.getDate()
    });
    localStorage.setItem(MEET_KEY, JSON.stringify(list));
    renderMeetings();
    var s = document.getElementById("meetSaved");
    s.hidden = false; setTimeout(function () { s.hidden = true; }, 2500);
  });
  renderMeetings();

  /* ===== 今日の一手 ===== */
  var ideas = [
    "自分の住所：コックピットを自分の住所にする2工程のうち、まず置き場での登録だけ進める。行き先の1行は、名前 cockpit・行き先 ainaokari.github.io。",
    "止まってるところ：コックピットの「止まってるところ」を開いて、今日いちばん気になる1つだけ選ぶ。残りは明日でいい。",
    "結果の受け箱：今朝の報告で出た「できたこと」を1件だけ受け箱に貼る。今日の続きが、ここから積み上がる。",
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
    "あかりOS：AIに任せたい小さな繰り返しを1つだけ見つける。大きくなくていい、1つだけ。",
    "AI会議：コックピットの会議欄に議題を1つ置いて、5人分の質問文を作ってみる。答えの違いが財産になる。"
  ];
  var ideaEl = document.getElementById("idea");
  var last = -1;
  document.getElementById("ideaBtn").addEventListener("click", function () {
    var i;
    do { i = Math.floor(Math.random() * ideas.length); } while (i === last);
    last = i;
    ideaEl.textContent = ideas[i];
    ideaEl.classList.remove("pop");
    void ideaEl.offsetWidth;
    ideaEl.classList.add("pop");
  });
})();
