/* =========================================================
   cast-popup.js
   起動時に「今日のあなたの推し写真」ポップアップを表示する。
   ギャラリーからランダムに3枚選び、裏面（ハート柄）で表示。
   1枚選ぶとめくれて表示され、そのあとメインページへ進める。
   ※ castData はcast.html内で定義済みのグローバル変数を利用する。
   ========================================================= */

function initOshiPopup(castKey) {
  const data = (typeof castData !== 'undefined') ? castData[castKey] : null;
  const overlay = document.getElementById('oshiPopup');
  if (!overlay) return;

  // ギャラリーが無い/少ない場合はポップアップをスキップしてすぐ本編へ
  if (!data || !Array.isArray(data.gallery) || data.gallery.length < 3) {
    closeOshiPopup();
    return;
  }

  document.body.classList.add('oshi-popup-active');
  overlay.classList.remove('oshi-hidden');

  // タイトルにキャスト名を反映
  const titleEl = document.getElementById('oshiPopupTitle');
  if (titleEl) {
    const shortName = (data.name || '').split('(')[0].trim();
    titleEl.textContent = `${shortName} の「今日の推し写真」を引いてみよう`;
  }

  // ギャラリーから重複なしで3枚ランダム抽出
  const pool = [...data.gallery];
  const picks = [];
  for (let i = 0; i < 3 && pool.length > 0; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    picks.push(pool.splice(idx, 1)[0]);
  }

  const cardsContainer = document.getElementById('oshiCards');
  const revealBox = document.getElementById('oshiReveal');
  const revealImg = document.getElementById('oshiRevealImg');
  const revealCaptionHolder = document.getElementById('oshiRevealCaption');
  cardsContainer.innerHTML = '';
  revealBox.style.display = 'none';
  cardsContainer.style.display = 'flex';

  picks.forEach((url, i) => {
    const card = document.createElement('div');
    card.className = 'oshi-card';
    card.dataset.index = i;
    card.innerHTML = `
      <div class="oshi-card-face oshi-card-back"></div>
      <div class="oshi-card-face oshi-card-front">
        <img src="${url}" alt="推し写真候補" loading="lazy">
      </div>
    `;
    card.addEventListener('click', () => handleOshiPick(card, url, picks, data, cardsContainer, revealBox, revealImg, revealCaptionHolder));
    cardsContainer.appendChild(card);
  });
}

function handleOshiPick(pickedCard, url, allUrls, data, cardsContainer, revealBox, revealImg, revealCaptionHolder) {
  // 既に選択済みなら無視
  if (cardsContainer.dataset.locked === '1') return;
  cardsContainer.dataset.locked = '1';

  const allCards = cardsContainer.querySelectorAll('.oshi-card');
  allCards.forEach(c => {
    if (c === pickedCard) {
      c.classList.add('picked');
    } else {
      c.classList.add('not-picked');
    }
  });

  const shortName = (data.name || '').split('(')[0].trim();

  setTimeout(() => {
    cardsContainer.style.display = 'none';
    revealBox.style.display = 'block';
    revealImg.src = url;
    revealImg.alt = `${shortName}の推し写真`;
    if (revealCaptionHolder) {
      revealCaptionHolder.textContent = `今日のあなたの推しは、この一枚。`;
    }
  }, 750);
}

function closeOshiPopup() {
  const overlay = document.getElementById('oshiPopup');
  if (overlay) overlay.classList.add('oshi-hidden');
  document.body.classList.remove('oshi-popup-active');
}

document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('oshiContinueBtn');
  if (btn) btn.addEventListener('click', closeOshiPopup);
});
