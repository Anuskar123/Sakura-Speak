// Removed import, using window.japaneseAppArgs
const vocabulary = window.japaneseAppArgs.vocabulary;
const grammar = window.japaneseAppArgs.grammar;
const tags = window.japaneseAppArgs.tags;

// SRS Intervals (in Hours) - WaniKani Style
const SRS_INTERVALS = {
    1: 4,      // Apprentice I
    2: 8,      // Apprentice II
    3: 23,     // Apprentice III (Almost 1 day)
    4: 47,     // Apprentice IV (Almost 2 days)
    5: 168,    // Guru I (1 week)
    6: 336,    // Guru II (2 weeks)
    7: 720,    // Master (1 month)
    8: 2880,   // Enlightened (4 months)
    9: 0       // Burned (Forever)
};

class JapaneseApp {
    constructor() {
        this.state = {
            currentView: 'home',
            currentCategory: null,
            currentVocabList: [],
            currentIndex: 0,
            isFlipped: false,
            quizScore: 0,
            quizCurrentQuestionIndex: 0,
            // New: Load Progress from Storage
            userProgress: JSON.parse(localStorage.getItem('sakura_progress')) || {}
        };

        // Cache DOM elements
        this.elements = {
            views: {
                home: document.getElementById('home-view'),
                dashboard: document.getElementById('dashboard-view'),
                flashcard: document.getElementById('flashcard-view'),
                quiz: document.getElementById('quiz-view'),
                grammar: document.getElementById('grammar-view'),
                dictionary: document.getElementById('dictionary-view')
            },
            categoryList: document.getElementById('category-list'),
            dictionary: {
                body: document.getElementById('dictionary-body'),
                search: document.getElementById('dict-search')
            },
            flashcard: {
                card: document.querySelector('.flashcard'),
                kanji: document.getElementById('fc-kanji'),
                kana: document.getElementById('fc-kana'),
                english: document.getElementById('fc-english'),
                romaji: document.getElementById('fc-romaji'),
                counter: document.getElementById('flashcard-counter'),
                title: document.getElementById('current-category-title')
            },
            quiz: {
                question: document.getElementById('quiz-question'),
                options: document.getElementById('quiz-options'),
                score: document.getElementById('quiz-score')
            }
        };

        this.init();
    }

    init() {
        this.renderCategories();
        this.renderDictionary(vocabulary); // Initial full list
        this.renderGrammarList(); // New Grammar List
        this.updateReviewDashboard(); // Check for due reviews

        // Search Listener
        this.elements.dictionary.search.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            const filtered = vocabulary.filter(v =>
                v.english.toLowerCase().includes(query) ||
                v.romaji.toLowerCase().includes(query) ||
                v.kanji.includes(query) ||
                v.kana.includes(query)
            );
            this.renderDictionary(filtered);
        });
    }

    saveProgress() {
        localStorage.setItem('sakura_progress', JSON.stringify(this.state.userProgress));
        this.updateReviewDashboard();
    }

    updateReviewDashboard() {
        const now = Date.now();
        const due = Object.values(this.state.userProgress).filter(item => item.nextReview <= now && item.srsStage < 9).length;

        const badge = document.getElementById('review-badge');
        if (badge) {
            badge.textContent = due > 0 ? `${due} Reviews` : 'No Reviews';
            badge.style.display = due > 0 ? 'inline-block' : 'none';
        }
    }

    // --- SRS Logic ---
    submitSRSResult(itemId, isCorrect) {
        if (!this.state.userProgress[itemId]) {
            this.state.userProgress[itemId] = { srsStage: 0, nextReview: 0 };
        }

        let item = this.state.userProgress[itemId];

        if (isCorrect) {
            item.srsStage = Math.min(item.srsStage + 1, 9);
        } else {
            // Penalty: Drop stage
            item.srsStage = Math.max(item.srsStage - 1, 1);
        }

        // Calculate Next Review
        if (item.srsStage === 9) {
            item.nextReview = Infinity; // Burned
        } else {
            const hours = SRS_INTERVALS[item.srsStage] || 4;
            item.nextReview = Date.now() + (hours * 60 * 60 * 1000);
        }

        this.saveProgress();
    }

    // --- Grammar Logic ---
    renderGrammarList() {
        const container = document.getElementById('grammar-list');
        if (!container) return;

        container.innerHTML = '';
        grammar.forEach(g => {
            const card = document.createElement('div');
            card.className = 'glass-panel';
            card.style.marginBottom = '1.5rem';
            card.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(0,0,0,0.05); padding-bottom:0.5rem; margin-bottom:1rem;">
                    <h3 style="font-size:1.5rem; color:var(--accent-color);">${g.title}</h3>
                    <span style="background:var(--bg-gradient-end); padding:0.2rem 0.8rem; border-radius:20px; font-size:0.8rem;">Bunpro Style</span>
                </div>
                <div style="display:grid; grid-template-columns: 1fr 2fr; gap:1rem;">
                    <div>
                        <strong style="display:block; color:#666; font-size:0.9rem;">Structure</strong>
                        <div style="font-family:'Noto Serif JP'; font-size:1.2rem;">${g.structure}</div>
                    </div>
                    <div>
                        <strong style="display:block; color:#666; font-size:0.9rem;">Meaning</strong>
                        <div>${g.meaning}</div>
                        <div style="font-size:0.9rem; color:#888; margin-top:0.3rem;">${g.nuance}</div>
                    </div>
                </div>
                <div style="margin-top:1rem; background:rgba(255,255,255,0.5); padding:1rem; border-radius:12px;">
                    <strong style="display:block; margin-bottom:0.5rem; color:#2d3436;">Example:</strong>
                    <div style="font-size:1.1rem;">${g.example}</div>
                </div>
            `;
            container.appendChild(card);
        });
    }

    renderDictionary(list) {
        this.elements.dictionary.body.innerHTML = '';
        list.forEach(word => {
            const tr = document.createElement('tr');
            tr.style.borderBottom = '1px solid rgba(0,0,0,0.05)';
            tr.innerHTML = `
                <td style="padding: 1rem; font-family: 'Noto Serif JP'; font-size: 1.2rem;">${word.kanji}</td>
                <td style="padding: 1rem;">${word.kana}</td>
                <td style="padding: 1rem; color: #666;">${word.romaji}</td>
                <td style="padding: 1rem; font-weight: 600;">${word.english}</td>
            `;
            this.elements.dictionary.body.appendChild(tr);
        });
    }

    navigate(viewName) {
        // Hide all views
        Object.values(this.elements.views).forEach(el => el.classList.add('hidden'));

        // Show target view
        if (this.elements.views[viewName]) {
            this.elements.views[viewName].classList.remove('hidden');
            this.state.currentView = viewName;
        }

        if (viewName === 'home') {
            // Reset state if needed
        }
    }

    renderCategories() {
        this.elements.categoryList.innerHTML = '';
        tags.forEach(tag => {
            const card = document.createElement('div');
            card.className = 'category-card glass-panel';
            // Count words in this category
            const count = tag.id === 'all'
                ? vocabulary.length
                : vocabulary.filter(v => v.tags.includes(tag.id)).length;

            card.innerHTML = `
                <h3>${tag.label}</h3>
                <p>${count} Words</p>
            `;
            card.onclick = () => this.startFlashcards(tag.id);
            this.elements.categoryList.appendChild(card);
        });
    }

    startFlashcards(categoryId) {
        this.state.currentCategory = categoryId;
        this.state.currentVocabList = this.getVocabForCategory(categoryId);
        this.state.currentIndex = 0;
        this.state.isFlipped = false;

        // Fisher-Yates shuffle for randomness
        this.shuffleArray(this.state.currentVocabList);

        this.updateFlashcardUI();
        this.navigate('flashcard');
    }

    getVocabForCategory(categoryId) {
        if (categoryId === 'all') return [...vocabulary];
        return vocabulary.filter(v => v.tags.includes(categoryId));
    }

    updateFlashcardUI() {
        const word = this.state.currentVocabList[this.state.currentIndex];

        // Reset flip state
        this.elements.flashcard.card.classList.remove('is-flipped');
        this.state.isFlipped = false;

        // Update Content
        this.elements.flashcard.kanji.textContent = word.kanji;
        this.elements.flashcard.kana.textContent = word.kana;
        this.elements.flashcard.english.textContent = word.english;
        this.elements.flashcard.romaji.textContent = word.romaji;

        // New: Kanji Details on Back
        const detailsDiv = document.getElementById('fc-details');
        if (detailsDiv) {
            if (word.radicals) {
                detailsDiv.innerHTML = `
                    <div style="margin-top:0.5rem; font-size:0.9rem;"><strong>Radicals:</strong> ${word.radicals}</div>
                    <div style="font-size:0.9rem;"><strong>On:</strong> ${word.onyomi || '-'} | <strong>Kun:</strong> ${word.kunyomi || '-'}</div>
                `;
            } else {
                detailsDiv.innerHTML = '';
            }
        }

        // Update Counter
        this.elements.flashcard.counter.textContent = `${this.state.currentIndex + 1} / ${this.state.currentVocabList.length}`;

        // Update Title
        const category = tags.find(t => t.id === this.state.currentCategory);
        this.elements.flashcard.title.textContent = category ? category.label : 'Flashcards';
    }

    // --- New SRS Controls ---
    markSRS(isCorrect) {
        const word = this.state.currentVocabList[this.state.currentIndex];
        this.submitSRSResult(word.id, isCorrect);

        // Visual Feedback
        const feedback = document.createElement('div');
        feedback.textContent = isCorrect ? 'SRS Level UP!' : 'SRS Penalty';
        feedback.style.position = 'absolute';
        feedback.style.top = '50%';
        feedback.style.left = '50%';
        feedback.style.transform = 'translate(-50%, -50%)';
        feedback.style.background = isCorrect ? 'var(--success-color)' : 'var(--error-color)';
        feedback.style.color = 'white';
        feedback.style.padding = '1rem 2rem';
        feedback.style.borderRadius = '20px';
        feedback.style.zIndex = '100';
        feedback.style.animation = 'fadeOut 1.5s forwards';
        document.body.appendChild(feedback);

        setTimeout(() => feedback.remove(), 1500);

        this.nextCard();
    }

    flipCard() {
        this.state.isFlipped = !this.state.isFlipped;
        this.elements.flashcard.card.classList.toggle('is-flipped');
    }

    nextCard() {
        if (this.state.currentIndex < this.state.currentVocabList.length - 1) {
            this.state.currentIndex++;
            setTimeout(() => this.updateFlashcardUI(), 300); // Small delay for smooth transition if needed based on anim
        } else {
            // Loop back to start or show finished? For now loop.
            this.state.currentIndex = 0;
            this.updateFlashcardUI();
        }
    }

    prevCard() {
        if (this.state.currentIndex > 0) {
            this.state.currentIndex--;
            this.updateFlashcardUI();
        }
    }

    // --- Quiz Logic ---

    startQuizFromCategory() {
        // Use current category
        this.state.quizScore = 0;
        this.state.quizCurrentQuestionIndex = 0;

        // Shuffle again for quiz order
        this.shuffleArray(this.state.currentVocabList);

        this.updateQuizUI();
        this.navigate('quiz');
    }

    updateQuizUI() {
        if (this.state.quizCurrentQuestionIndex >= this.state.currentVocabList.length) {
            alert(`Quiz Complete! Score: ${this.state.quizScore} / ${this.state.currentVocabList.length}`);
            this.navigate('dashboard');
            return;
        }

        const currentWord = this.state.currentVocabList[this.state.quizCurrentQuestionIndex];
        this.elements.quiz.question.textContent = currentWord.kanji;
        this.elements.quiz.score.textContent = this.state.quizScore;

        // Generate Options (1 Correct + 3 Distractors)
        const options = [currentWord];
        const distractors = this.getDistractors(currentWord, 3);
        options.push(...distractors);

        this.shuffleArray(options);

        this.elements.quiz.options.innerHTML = '';
        options.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'option-btn';
            btn.textContent = opt.english;
            btn.onclick = () => this.handleQuizAnswer(opt, currentWord, btn);
            this.elements.quiz.options.appendChild(btn);
        });
    }

    getDistractors(correctWord, count) {
        // Filter out correct word
        const available = vocabulary.filter(v => v.id !== correctWord.id);
        this.shuffleArray(available);
        return available.slice(0, count);
    }

    handleQuizAnswer(selected, correct, btnElement) {
        const buttons = this.elements.quiz.options.querySelectorAll('.option-btn');

        // Disable all buttons
        buttons.forEach(b => b.disabled = true);

        if (selected.id === correct.id) {
            this.state.quizScore++;
            btnElement.classList.add('correct');
        } else {
            btnElement.classList.add('wrong');
            // Highlight correct one
            buttons.forEach(b => {
                if (b.textContent === correct.english) b.classList.add('correct');
            });
        }

        // Next question delay
        setTimeout(() => {
            this.state.quizCurrentQuestionIndex++;
            this.updateQuizUI();
        }, 1500);
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }
}

// Initialize App
const app = new JapaneseApp();
window.app = app; // Expose to window for onclick handlers
