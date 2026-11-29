/* =========================================
   【セリフと数値のデータ設定】
   ========================================= */
const scriptData = [
    // ① 0秒〜1.15秒で 10 → 77 kcal へ増加
    { number: 1, text: "初めにドキドキを砕いて", percent: 3, kcal: 58, image: "character.png", duration: 1.15 },
    // ② 1.15秒〜2.41秒で 77 → 109 kcal へ増加
    { number: 2, text: "その欠片とミルクで溶かして", percent: 80, kcal: 77, image: "character.png", duration: 1.26 },
    // ③ 2.41秒〜3.66秒で食塩相当量 0 → 16 bit へ増加
    { number: 3, text: "7gの嫌味を注いで", percent: 91, kcal: 105, image: "character.png", duration: 1.25 },
    // ④ 3.66秒〜4.41秒（⑤と合わせて1.95秒で 214 kcal / 64 GB へ増加）
    { number: 4, text: "混ぜたら砂糖と想いで", percent: 91, kcal: 109, image: "character.png", duration: 0.75 },
    // ⑤ 4.41秒〜5.61秒
    { number: 5, text: "焼こう39分", percent: 91, kcal: 119, image: "character.png", duration: 1.20 },
    // ⑥ 5.61秒〜6.11秒
    { number: 6, text: "ちょっと", percent: 91, kcal: 171, image: "character.png", duration: 0.5 },
    // ⑦ 6.11秒〜7.29秒で声量 0 → -5 dB へ増加
    { number: 7, text: "周りからの視線で冷やして", percent: 93, kcal: 214, image: "character.png", duration: 1.18 },
    // ⑧ 糖質 32 GB、食塩相当量 64 bit、声量 -10 dB
    { number: 8, text: "ヒミツの私だけは隠して", percent: 93, kcal: 214, image: "character.png", duration: 1.25 },
    // ⑨ 声量 -10 → 0 dB
    { number: 9, text: "はなせやしない", percent: 93, kcal: 214, image: "character.png", duration: 0.48, replaceSameNumber: true },
    { number: 9, text: "ない", percent: 93, kcal: 214, image: "character.png", duration: 0.14, replaceSameNumber: true },
    { number: 9, text: "ない", percent: 93, kcal: 214, image: "character.png", duration: 0.14, replaceSameNumber: true },
    { number: 9, text: "ないね", percent: 93, kcal: 214, image: "character.png", duration: 1.20, replaceSameNumber: true }
];

/* =========================================
   【DOM要素・状態管理】
   ========================================= */
const stage = document.getElementById("stage");
const chatContainer = document.getElementById("chatContainer");
const progressFill = document.getElementById("progressFill");
const percentNum = document.getElementById("percentNum");
const kcalText = document.getElementById("kcal");
const sugarText = document.getElementById("sugar");
const saltText = document.getElementById("salt");
const volumeText = document.getElementById("volume");

let currentIndex = 0;
let timerId = null;
let gaugeAnimId = null;

const nutritionState = {
    kcal: 10,
    sugar: 32,
    salt: 0,
    volume: 0
};
const nutritionAnimIds = {};

/* =========================================
   【ロードゲージ・栄養成分の滑らかアニメーション】
   ========================================= */
function animateProgress(startPct, endPct, durationSec, easing = "linear") {
    cancelAnimationFrame(gaugeAnimId);
    const startTime = performance.now();
    const durationMs = durationSec * 1500;

    function update(now) {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / durationMs);

        let easedT = t;
        if (easing === "easeOut") {
            easedT = 1 - Math.pow(1 - t, 2);
        }

        const current = startPct + (endPct - startPct) * easedT;
        if (progressFill) progressFill.style.width = current.toFixed(1) + "%";
        if (percentNum) percentNum.textContent = Math.floor(current);

        if (t < 1) {
            gaugeAnimId = requestAnimationFrame(update);
        } else {
            if (progressFill) progressFill.style.width = endPct + "%";
            if (percentNum) percentNum.textContent = endPct;
        }
    }

    gaugeAnimId = requestAnimationFrame(update);
}

function animateNutrition(key, element, targetVal, unit, durationSec) {
    if (!element) return;
    cancelAnimationFrame(nutritionAnimIds[key]);

    const startVal = nutritionState[key];
    const startTime = performance.now();
    const durationMs = durationSec * 1500;

    function update(now) {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / durationMs);

        nutritionState[key] = startVal + (targetVal - startVal) * t;
        element.textContent = Math.round(nutritionState[key]) + " " + unit;

        if (t < 1) {
            nutritionAnimIds[key] = requestAnimationFrame(update);
        } else {
            nutritionState[key] = targetVal;
            element.textContent = targetVal + " " + unit;
        }
    }

    nutritionAnimIds[key] = requestAnimationFrame(update);
}

/* =========================================
   【吹き出し追加・連動処理】
   ========================================= */
function addNextMessage() {
    if (currentIndex >= scriptData.length) return;

    const item = scriptData[currentIndex];
    const badgeNum = item.number !== undefined ? item.number : (currentIndex + 1);

    // 1. 直前の吹き出しが同じ番号（9番）かチェック
    const firstBubble = chatContainer.querySelector(".chat-bubble");
    const isReplacingSame = item.replaceSameNumber && firstBubble && firstBubble.dataset.number === String(badgeNum);

    if (isReplacingSame) {
        firstBubble.remove();
    }

    // 2. 新しい吹き出しを生成
    const bubble = document.createElement("div");
    bubble.dataset.number = badgeNum;

    if (isReplacingSame) {
        bubble.className = "chat-bubble is-entering-slow";
        bubble.style.setProperty("--enter-duration", "0.25s");
        bubble.style.transitionTimingFunction = "cubic-bezier(0.25, 1, 0.5, 1)";
    } else {
        bubble.className = "chat-bubble is-entering";
        bubble.style.setProperty("--enter-duration", "1s");
    }

    bubble.innerHTML = `
        <div class="badge">${badgeNum}</div>
        <div class="message-text">${item.text}</div>
    `;

    chatContainer.prepend(bubble);

    // 3. 吹き出しの位置（上・真ん中・下・場外）を更新
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            bubble.classList.remove("is-entering", "is-entering-slow");

            const allBubbles = chatContainer.querySelectorAll(".chat-bubble");

            allBubbles.forEach((el, index) => {
                el.style.setProperty("--slot", index);

                if (index >= 3) {
                    el.style.opacity = "0";
                    setTimeout(() => {
                        if (el.parentNode) el.remove();
                    }, 1000);
                } else {
                    el.style.opacity = "1";
                }
            });
        });
    });

    // 4. ロードゲージの制御（①〜②終了で3%→80%、③終了で80%→91%、⑦低速時に91%→93%）
    if (currentIndex === 0) {
        const total1and2 = scriptData[0].duration + scriptData[1].duration;
        animateProgress(3, 80, total1and2, "linear");
    } else if (currentIndex === 2) {
        animateProgress(80, 91, item.duration, "easeOut");
    } else if (currentIndex === 6) {
        const delaySec = 0.35;
        const remainSec = Math.max(0.2, item.duration - delaySec);
        setTimeout(() => {
            animateProgress(91, 93, remainSec, "easeOut");
        }, delaySec * 1000);
    }

    // 5. 栄養成分の更新
    switch (badgeNum) {
        case 1: // ①：エネルギー 10 → 77 kcal
            animateNutrition("kcal", kcalText, 77, "kcal", item.duration);
            break;

        case 2: // ②：エネルギー 77 → 109 kcal
            animateNutrition("kcal", kcalText, 109, "kcal", item.duration);
            break;

        case 3: // ③：食塩相当量 0 → 16 bit
            animateNutrition("salt", saltText, 16, "bit", item.duration);
            break;

        case 4: // ④：④と⑤の合計時間をかけてエネルギー 214 kcal・糖質 64 GB へ
            const duration4and5 = scriptData[3].duration + scriptData[4].duration;
            animateNutrition("kcal", kcalText, 214, "kcal", duration4and5);
            animateNutrition("sugar", sugarText, 64, "GB", duration4and5);
            break;

        case 5:
        case 6:
            break;

        case 7: // ⑦：声量 0 → -5 dB
            animateNutrition("volume", volumeText, -5, "dB", item.duration);
            break;

        case 8: // ⑧：糖質 32 GB、食塩相当量 64 bit、声量 -10 dB
            animateNutrition("sugar", sugarText, 32, "GB", item.duration);
            animateNutrition("salt", saltText, 64, "bit", item.duration);
            animateNutrition("volume", volumeText, -10, "dB", item.duration);
            break;

        case 9: // ⑨：最初の「はなせやしない」のタイミングで声量 -10 → 0 dB へ戻す
            if (!isReplacingSame) {
                animateNutrition("volume", volumeText, 0, "dB", 0.6);
            }
            break;
    }

    // 6. 立ち絵の切り替え（16:9ステージ枠 #stage に反映）
    if (item.image && stage) {
        stage.style.backgroundImage = `url('${item.image}')`;
    }

    currentIndex++;
}

/* =========================================
   【自動再生シーケンス・初期化】
   ========================================= */
function playSequence() {
    if (currentIndex >= scriptData.length) return;

    // 現在のセリフの待機時間（秒 → ミリ秒）を取得
    const waitMs = scriptData[currentIndex].duration * 1500;

    // セリフを表示（この中で currentIndex が +1 される）
    addNextMessage();

    // 次のセリフがある場合、指定秒数後に次を予約
    if (currentIndex < scriptData.length) {
        timerId = setTimeout(playSequence, waitMs);
    }
}

// ページ読み込み直後に初期値をセットしてスタート
window.addEventListener("DOMContentLoaded", () => {
    if (kcalText) kcalText.textContent = "10 kcal";
    if (sugarText) sugarText.textContent = "32 GB";
    if (saltText) saltText.textContent = "0 bit";
    if (volumeText) volumeText.textContent = "0 dB";

    playSequence();
});