// تبديل الوضع الليلي والنهاري
document.getElementById('theme-toggle').addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
});

// التنقل بين الصفحات
function navigateTo(targetId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(targetId).classList.add('active');
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.getAttribute('data-target') === targetId);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.querySelectorAll('.nav-item').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        navigateTo(link.getAttribute('data-target'));
    });
});

// ==========================================
// 1. بنك الأسئلة الموحد (سؤال بملء الشاشة + تصحيح فوري)
// ==========================================
let unifiedIndex = 0;
let unifiedCorrect = 0;

window.startUnifiedBank = function() {
    unifiedIndex = 0;
    unifiedCorrect = 0;
    document.body.classList.add('fullscreen-quiz');
    navigateTo('bank-active');
    renderUnifiedQuestion();
};

window.exitUnifiedBank = function() {
    document.body.classList.remove('fullscreen-quiz');
    navigateTo('bank-hub');
};

function renderUnifiedQuestion() {
    const container = document.getElementById('unified-bank-container');
    const total = allUnifiedQuestions.length;
    const item = allUnifiedQuestions[unifiedIndex];

    let optionsHtml = '';
    item.options.forEach((opt, oIdx) => {
        optionsHtml += `<button class="opt-btn" onclick="answerUnifiedQ(${oIdx}, this)">${opt}</button>`;
    });

    container.innerHTML = `
        <div class="fs-quiz-wrapper">
            <div class="fs-quiz-topbar">
                <div class="fs-stats">سؤال ${unifiedIndex + 1} من ${total} | الصحيحة: ${unifiedCorrect}</div>
                <button class="btn btn-outline" style="padding:0.4rem 0.9rem;" onclick="exitUnifiedBank()">خروج ✕</button>
            </div>
            <div class="progress-bar-bg">
                <div class="progress-bar-fill" style="width:${((unifiedIndex + 1) / total) * 100}%"></div>
            </div>

            <div class="fs-question-box">
                <div class="fs-question-text">${unifiedIndex + 1}. ${item.q}</div>
                <div class="fs-options" id="fs-options-group">${optionsHtml}</div>
                <div class="reason-box hidden" id="fs-reason-box"></div>
            </div>

            <div class="fs-footer">
                <button class="btn btn-primary btn-lg hidden" id="fs-next-btn" onclick="nextUnifiedQuestion()">
                    ${unifiedIndex === total - 1 ? 'إنهاء وعرض النتيجة 🏆' : 'التالي ⬅️'}
                </button>
            </div>
        </div>
    `;
}

window.answerUnifiedQ = function(chosenIdx, btnEl) {
    const qData = allUnifiedQuestions[unifiedIndex];
    const buttons = document.querySelectorAll('#fs-options-group .opt-btn');
    buttons.forEach(b => b.disabled = true);

    const reasonBox = document.getElementById('fs-reason-box');
    if (chosenIdx === qData.ans) {
        btnEl.classList.add('correct');
        btnEl.innerHTML += ' ✔️ (إجابة صحيحة)';
        unifiedCorrect++;
        reasonBox.innerHTML = `<strong>أحسنت!</strong> ${qData.reason || ''}`;
    } else {
        btnEl.classList.add('wrong');
        btnEl.innerHTML += ' ❌ (إجابة خاطئة)';
        buttons[qData.ans].classList.add('correct');
        buttons[qData.ans].innerHTML += ' ✔️ (الإجابة الصحيحة)';
        reasonBox.innerHTML = `<strong>التصحيح والتعليل:</strong> ${qData.reason || ''}`;
    }

    reasonBox.classList.remove('hidden');
    document.getElementById('fs-next-btn').classList.remove('hidden');
};

window.nextUnifiedQuestion = function() {
    if (unifiedIndex < allUnifiedQuestions.length - 1) {
        unifiedIndex++;
        renderUnifiedQuestion();
    } else {
        const total = allUnifiedQuestions.length;
        const container = document.getElementById('unified-bank-container');
        container.innerHTML = `
            <div class="fs-quiz-wrapper" style="justify-content:center; align-items:center; text-align:center;">
                <div class="fs-question-box" style="max-width:520px; align-items:center;">
                    <h2>🎉 انتهى الاختبار!</h2>
                    <div class="score-circle">${unifiedCorrect} / ${total}</div>
                    <p style="margin-bottom:1.5rem;">بالتوفيق يا Cap.AbdAlslam Mostafa 🥊</p>
                    <button class="btn btn-primary btn-lg" onclick="exitUnifiedBank()">العودة للرئيسية</button>
                </div>
            </div>
        `;
    }
};

// ==========================================
// 2. امتحان الـ 100 سؤال (تصحيح نهائي في الآخر)
// ==========================================
let e100Index = 0;
let e100Answers = [];
let e100Timer;
let e100TimeLeft = 60 * 60;

document.getElementById('start-exam100').addEventListener('click', () => {
    e100Index = 0;
    e100Answers = new Array(allUnifiedQuestions.length).fill(null);
    e100TimeLeft = 60 * 60;
    document.body.classList.add('fullscreen-quiz');
    navigateTo('exam100-active');
    renderE100Question();

    clearInterval(e100Timer);
    e100Timer = setInterval(() => {
        e100TimeLeft--;
        const m = String(Math.floor(e100TimeLeft / 60)).padStart(2, '0');
        const s = String(e100TimeLeft % 60).padStart(2, '0');
        const timerEl = document.getElementById('e100-timer-val');
        if (timerEl) timerEl.textContent = `${m}:${s}`;
        if (e100TimeLeft <= 0) finishE100();
    }, 1000);
});

function renderE100Question() {
    const container = document.getElementById('e100-fs-container');
    const total = allUnifiedQuestions.length;
    const item = allUnifiedQuestions[e100Index];

    let optionsHtml = '';
    item.options.forEach((opt, oIdx) => {
        optionsHtml += `<button class="opt-btn" onclick="selectE100(${oIdx}, this)">${opt}</button>`;
    });

    container.innerHTML = `
        <div class="fs-quiz-wrapper">
            <div class="fs-quiz-topbar">
                <div class="fs-stats">سؤال ${e100Index + 1} من ${total}</div>
                <div class="fs-timer">⏱️ <span id="e100-timer-val">60:00</span></div>
            </div>
            <div class="progress-bar-bg">
                <div class="progress-bar-fill" style="width:${((e100Index + 1) / total) * 100}%"></div>
            </div>

            <div class="fs-question-box">
                <div class="fs-question-text">${e100Index + 1}. ${item.q}</div>
                <div class="fs-options" id="e100-options-group">${optionsHtml}</div>
            </div>

            <div class="fs-footer">
                <button class="btn btn-primary btn-lg" id="e100-next-btn" disabled onclick="nextE100()">
                    ${e100Index === total - 1 ? 'إنهاء وعرض النتيجة 🏆' : 'التالي ⬅️'}
                </button>
            </div>
        </div>
    `;
}

window.selectE100 = function(oIdx, btnEl) {
    e100Answers[e100Index] = oIdx;
    document.querySelectorAll('#e100-options-group .opt-btn').forEach(b => b.classList.remove('selected'));
    btnEl.classList.add('selected');
    document.getElementById('e100-next-btn').disabled = false;
};

window.nextE100 = function() {
    if (e100Index < allUnifiedQuestions.length - 1) {
        e100Index++;
        renderE100Question();
    } else {
        finishE100();
    }
};

function finishE100() {
    clearInterval(e100Timer);
    document.body.classList.remove('fullscreen-quiz');

    let score = 0;
    let revHtml = '<h3 style="margin-top:1.5rem;">تصحيح الأسئلة التي أخطأت فيها:</h3>';
    allUnifiedQuestions.forEach((q, idx) => {
        if (e100Answers[idx] === q.ans) {
            score++;
        } else {
            const uAns = e100Answers[idx] !== null ? q.options[e100Answers[idx]] : 'لم تُجب';
            revHtml += `<div class="review-item">
                <p><strong>${idx + 1}. ${q.q}</strong></p>
                <p style="color:var(--danger);">إجابتك: ${uAns}</p>
                <p style="color:var(--success);">الصحيح: ${q.options[q.ans]}</p>
                <p style="font-size:0.9rem; color:var(--text-muted);">التعليل: ${q.reason || ''}</p>
            </div>`;
        }
    });

    document.getElementById('e100-score').textContent = score;
    document.getElementById('e100-max').textContent = allUnifiedQuestions.length;
    document.getElementById('e100-msg').textContent = score === allUnifiedQuestions.length
        ? 'علامة كاملة! مستعد تماماً للامتحان 🏆'
        : 'راجع الأخطاء بالأسفل لضمان الدرجة النهائية!';
    document.getElementById('e100-review').innerHTML = score === allUnifiedQuestions.length ? '' : revHtml;
    navigateTo('exam100-result');
}

window.exitExam100 = function() {
    clearInterval(e100Timer);
    document.body.classList.remove('fullscreen-quiz');
    navigateTo('home');
};