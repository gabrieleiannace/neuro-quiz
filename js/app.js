let allQuestions = [];
let currentQuizType = '35'; // or 'all'
let currentQuestions = [];
let startTime;
let timerInterval;

// Fetch questions on load
document.addEventListener('DOMContentLoaded', () => {
    fetch('data/questions.json')
        .then(response => response.json())
        .then(data => {
            allQuestions = data;
        })
        .catch(err => console.error('Error loading questions:', err));
});

function startQuiz(type) {
    currentQuizType = type;
    document.getElementById('landing-page').classList.add('hidden');
    document.getElementById('quiz-interface').classList.remove('hidden');

    // Select questions
    if (type === 'all') {
        currentQuestions = [...allQuestions];
    } else {
        // Shuffle and pick 35
        currentQuestions = allQuestions
            .sort(() => 0.5 - Math.random())
            .slice(0, 35);
    }

    renderQuiz();
    startTimer();
}

function renderQuiz() {
    const container = document.getElementById('questions-container');
    const navContainer = document.getElementById('quiz-navigation');

    container.innerHTML = '';
    navContainer.innerHTML = '';

    currentQuestions.forEach((q, index) => {
        const qNum = index + 1;

        // 1. Create Question Block
        const qBlock = document.createElement('div');
        qBlock.className = 'question-block';
        qBlock.id = `q-${qNum}`;

        // Info Column
        const infoCol = document.createElement('div');
        infoCol.className = 'info-column';
        infoCol.innerHTML = `
            <div><strong>Question ${qNum}</strong></div>
            <div style="margin-top:0.5rem; font-size:0.8rem">Not yet answered</div>
            <div style="margin-top:0.5rem; font-size:0.8rem">Marked out of 1.00</div>
        `;

        // Text Column
        const textCol = document.createElement('div');
        textCol.className = 'q-text-column';

        // Options HTML
        let optionsHtml = '';
        q.options.forEach(opt => {
            optionsHtml += `
                <li>
                    <label class="radio-label">
                        <input type="radio" name="q${q.id}" value="${opt}" onchange="markAnswered(${qNum})">
                        <span>${opt}</span>
                    </label>
                </li>
            `;
        });

        textCol.innerHTML = `
            <div class="question-text">${q.question}</div>
            <ul class="options-list">
                ${optionsHtml}
            </ul>
            <button class="solution-toggle" onclick="toggleSolution(${qNum})">Show Solution</button>
            <div id="sol-${qNum}" class="solution-box hidden">
                <strong>Correct Answer:</strong> ${q.answer}<br><br>
                <strong>Explanation:</strong><br>
                ${q.explanation}
            </div>
        `;

        qBlock.appendChild(infoCol);
        qBlock.appendChild(textCol);
        container.appendChild(qBlock);

        // 2. Navigation Button
        const navBtn = document.createElement('a');
        navBtn.className = 'nav-btn';
        navBtn.href = `#q-${qNum}`;
        navBtn.innerText = qNum;
        navBtn.id = `nav-${qNum}`;
        navContainer.appendChild(navBtn);
    });
}

function markAnswered(qIndex) {
    const navBtn = document.getElementById(`nav-${qIndex}`);
    if (navBtn) {
        navBtn.classList.add('answered');
    }
}

function toggleSolution(qIndex) {
    const solBox = document.getElementById(`sol-${qIndex}`);
    if (solBox.classList.contains('hidden')) {
        solBox.classList.remove('hidden');
    } else {
        solBox.classList.add('hidden');
    }
}

function startTimer() {
    startTime = Date.now();
    timerInterval = setInterval(() => {
        const now = Date.now();
        const diff = now - startTime;

        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        document.getElementById('timer').innerText =
            `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
    }, 1000);
}

function pad(num) {
    return num.toString().padStart(2, '0');
}

function finishAttempt() {
    // Stop timer
    clearInterval(timerInterval);
    alert('Attempt finished! Green = Correct, Red = Incorrect.');

    // Reveal all solutions and provide visual feedback
    const solutions = document.querySelectorAll('.solution-box');
    solutions.forEach(s => s.classList.remove('hidden'));

    currentQuestions.forEach((q, index) => {
        const qNum = index + 1;
        const qBlock = document.getElementById(`q-${qNum}`);

        // Find selected input
        // match the name attribute used in renderQuiz: name="q${q.id}"
        const selectedInput = document.querySelector(`input[name="q${q.id}"]:checked`);
        const userAnswer = selectedInput ? selectedInput.value : null;

        if (userAnswer === q.answer) {
            qBlock.classList.add('correct');
            qBlock.classList.remove('incorrect');
        } else {
            qBlock.classList.add('incorrect');
            qBlock.classList.remove('correct');
        }
    });
}
