window.addEventListener('DOMContentLoaded', () => {
    const gameBoard = document.getElementById('gameBoard');
    const restartBtn = document.getElementById('restartBtn');
    const shuffleBtn = document.getElementById('shuffleBtn');
    const soundBtn = document.getElementById('soundBtn');

    // كارت النتائج
    const resultModal = document.getElementById('resultModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalMessage = document.getElementById('modalMessage');
    const closeModalBtn = document.getElementById('closeModalBtn');

    // الأصوات
    const clickSound = document.getElementById("clickSound");
    const winSound = document.getElementById("winSound");
    const loseSound = document.getElementById("loseSound");

    let soundEnabled = true;
    let flippedCards = [];
    let lockBoard = false;

    // 1. تثبيت الصور والأرقام بالخارج (ثابتة لا تتغير)
    const fixedCards = [
        { number: 1, image: 'images/1.png' },
        { number: 2, image: 'images/2.png' },
        { number: 3, image: 'images/3.png' },
        { number: 4, image: 'images/4.png' },
        { number: 5, image: 'images/5.png' },
        { number: 6, image: 'images/6.png' },
        { number: 7, image: 'images/7.png' },
        { number: 8, image: 'images/8.png' },
        { number: 9, image: 'images/9.jpeg' },
        { number: 10, image: 'images/10.png' },
        { number: 11, image: 'images/11.png' },
        { number: 12, image: 'images/12.png' },
        { number: 13, image: 'images/13.jpeg' },
        { number: 14, image: 'images/14.png' },
        { number: 15, image: 'images/15.png' },
        { number: 16, image: 'images/16.png' }
    ];

    // 2. قائمة الجوائز التي سيتم خلطها بالداخل فقط
    const prizePool = [
        '💎1', '💎1', '💎1', '💎1',
        '💎2', '💎2', '💎2', '💎2',
        '💎3', '💎3', '💎5', '💎5',
        '🍀 حظ أوفر', '🍀 حظ أوفر', '🍀 حظ أوفر',
        '👑 الجائزة الكبرى'
    ];

    function playAudio(sound) {
        if (soundEnabled && sound) {
            sound.currentTime = 0;
            sound.play().catch(() => {});
        }
    }

    function showModal(title, message) {
        modalTitle.textContent = title;
        modalMessage.textContent = message;
        resultModal.style.display = 'flex';
    }

    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', () => {
            resultModal.style.display = 'none';
        });
    }

    function initGame() {
        if (!gameBoard) return;
        gameBoard.innerHTML = '';
        flippedCards = [];
        lockBoard = false;
        if (resultModal) resultModal.style.display = 'none';

        // خلط الجوائز بالداخل فقط عشوائياً
        const shuffledPrizes = [...prizePool].sort(() => Math.random() - 0.5);

        // إنشاء البطاقات بترتيب ثابت للصور والرقام، مع تعيين الجائزة المخفية
        fixedCards.forEach((cardInfo, index) => {
            const card = document.createElement('div');
            card.classList.add('card');

            // تعيين الجائزة من القائمة المخلوطة
            const assignedPrize = shuffledPrizes[index];
            card.dataset.prize = assignedPrize;

            card.innerHTML = `
                <div class="cardInner">
                    <div class="cardFront">
                        <img src="${cardInfo.image}" alt="Card ${cardInfo.number}">
                        <div class="cardNumber">${cardInfo.number}</div>
                    </div>
                    <div class="cardBack">
                        <div class="prize-text">${assignedPrize}</div>
                    </div>
                </div>
            `;

            card.addEventListener('click', () => flipCard(card));
            gameBoard.appendChild(card);
        });
    }

    function flipCard(card) {
            if (lockBoard || card === flippedCards[0] || card.classList.contains('open')) return;

            playAudio(clickSound);
            card.classList.add('open');

            const prize = card.dataset.prize;

            // إذا ظهرت الجائزة الكبرى فوراً في أول كارت
            if (prize.includes("👑")) {
                lockBoard = true;
                triggerWin(card, card, "👑 الجائزة الكبرى", "مبروك! لقد سحبت الجائزة الكبرى مباشرة!");
                return;
            }

            // إذا ظهر حظ أوفر فوراً في أول كارت
            if (prize.includes("🍀")) {
                lockBoard = true;
                playAudio(loseSound);
                setTimeout(() => {
                    showModal("🍀 حظ أوفر", "للأسف سحبت كارت الحظ العاثر، حاول مرة أخرى!");
                    card.classList.remove('open');
                    resetTurn();
                }, 600);
                return;
            }

            flippedCards.push(card);

            if (flippedCards.length === 2) {
                checkMatch();
            }
        }
    function checkMatch() {
        lockBoard = true;
        const [card1, card2] = flippedCards;
        const prize1 = card1.dataset.prize;
        const prize2 = card2.dataset.prize;

        // حالة الجائزة الكبرى
        if (prize1.includes("👑") || prize2.includes("👑")) {
            triggerWin(card1, card2, "👑 الجائزة الكبرى", "مبروك! لقد سحبت الجائزة الكبرى!");
            return;
        }

        // حالة حظ أوفر
        if (prize1.includes("🍀") || prize2.includes("🍀")) {
            playAudio(loseSound);
            setTimeout(() => {
                showModal("🍀 حظ أوفر", "للأسف لم تتطابق الجوائز، حاول مرة أخرى!");
                card1.classList.remove('open');
                card2.classList.remove('open');
                resetTurn();
            }, 600);
            return;
        }

        // تطابق الجوائز
        if (prize1 === prize2) {
            triggerWin(card1, card2, "🎉 فوز رائع!", `مبروك! لقد ربحت: ${prize1}`);
        } else {
            setTimeout(() => {
                card1.classList.remove('open');
                card2.classList.remove('open');
                resetTurn();
            }, 800);
        }
    }

    function triggerWin(card1, card2, title, message) {
        playAudio(winSound);

        card1.style.pointerEvents = 'none';
        card2.style.pointerEvents = 'none';

        setTimeout(() => {
            showModal(title, message);
            resetTurn();
        }, 500);
    }

    function resetTurn() {
        flippedCards = [];
        lockBoard = false;
    }

    if (soundBtn) {
        soundBtn.addEventListener('click', () => {
            soundEnabled = !soundEnabled;
            soundBtn.textContent = soundEnabled ? "🔊 الصوت" : "🔇 الصوت";
        });
    }

    if (restartBtn) restartBtn.addEventListener('click', initGame);
    if (shuffleBtn) shuffleBtn.addEventListener('click', initGame);

    initGame();
});