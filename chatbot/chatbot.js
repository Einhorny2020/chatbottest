(function () {
  const CONFIG = {
    apiUrl: '/api/chat',
    title: 'Assistant IA du cours',
    subtitle: 'Posez une question sur cette page',
    starterQuestions: [
      "Je n'arrive pas à installer Docker avec les commandes indiquées.",
      'À quoi sert Docker Compose dans ce chapitre ?',
      'Quels sont les prérequis avant de commencer ?',
      'Peux-tu résumer cette page en étapes simples ?'
    ]
  };

  function sanitizeHtml(value) {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function extractCourseContext() {
    const title = document.querySelector('h1')?.textContent?.trim() || document.title;
    const moduleTitle = document.querySelector('h2')?.textContent?.trim() || '';
    const updatedAt = Array.from(document.querySelectorAll('div, span, p'))
      .map((node) => node.textContent?.trim() || '')
      .find((text) => text.startsWith('Mis à jour le')) || '';

    const lessonContentEl = document.querySelector('.lesson-content');
    const lessonHtml = lessonContentEl ? lessonContentEl.innerHTML : '';
    const lessonText = lessonContentEl ? lessonContentEl.innerText.replace(/\s+/g, ' ').trim() : '';

    const menuItems = Array.from(document.querySelectorAll('.menu-lesson-item'))
      .map((node) => node.textContent.trim())
      .filter(Boolean);

    return {
      pageTitle: title,
      moduleTitle,
      updatedAt,
      menuItems,
      lessonHtml,
      lessonText,
      pageUrl: window.location.href
    };
  }

  function markdownToHtml(text) {
    const escaped = sanitizeHtml(text);
    return escaped
      .replace(/^###\s+(.*)$/gm, '<h4>$1</h4>')
      .replace(/^##\s+(.*)$/gm, '<h3>$1</h3>')
      .replace(/^#\s+(.*)$/gm, '<h2>$1</h2>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\n\n/g, '</p><p>')
      .replace(/\n/g, '<br>');
  }

  function createWidget() {
    const root = document.getElementById('course-ai-chatbot-root');
    if (!root) return;

    root.innerHTML = `
      <button id="course-ai-chatbot-toggle" class="course-ai-chatbot-toggle" aria-label="Ouvrir l'assistant IA">
        ✨
      </button>
      <section id="course-ai-chatbot-panel" class="course-ai-chatbot-panel" aria-live="polite">
        <header class="course-ai-chatbot-header">
          <div>
            <h2>${CONFIG.title}</h2>
            <p>${CONFIG.subtitle}</p>
          </div>
          <button id="course-ai-chatbot-close" class="course-ai-chatbot-close" aria-label="Fermer le chatbot">×</button>
        </header>

        <div id="course-ai-chatbot-messages" class="course-ai-chatbot-messages">
          <article class="course-ai-message assistant">
            <div class="course-ai-bubble">
              Bonjour 👋 Je peux répondre aux questions sur **ce chapitre**, résumer les étapes, reformuler les commandes ou aider au dépannage à partir du contenu affiché.
            </div>
          </article>
        </div>

        <div class="course-ai-chatbot-suggestions" id="course-ai-chatbot-suggestions"></div>

        <form id="course-ai-chatbot-form" class="course-ai-chatbot-form">
          <textarea id="course-ai-chatbot-input" rows="3" placeholder="Exemple : je n'arrive pas à installer Docker avec les commandes indiquées..." required></textarea>
          <button type="submit">Envoyer</button>
        </form>
      </section>
    `;

    const toggle = document.getElementById('course-ai-chatbot-toggle');
    const panel = document.getElementById('course-ai-chatbot-panel');
    const close = document.getElementById('course-ai-chatbot-close');
    const form = document.getElementById('course-ai-chatbot-form');
    const input = document.getElementById('course-ai-chatbot-input');
    const messages = document.getElementById('course-ai-chatbot-messages');
    const suggestions = document.getElementById('course-ai-chatbot-suggestions');

    CONFIG.starterQuestions.forEach((question) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'course-ai-suggestion';
      button.textContent = question;
      button.addEventListener('click', () => {
        input.value = question;
        form.requestSubmit();
      });
      suggestions.appendChild(button);
    });

    toggle.addEventListener('click', () => {
      panel.classList.toggle('is-open');
      toggle.classList.toggle('is-hidden');
      if (panel.classList.contains('is-open')) input.focus();
    });

    close.addEventListener('click', () => {
      panel.classList.remove('is-open');
      toggle.classList.remove('is-hidden');
    });

    function appendMessage(role, content, extraClass) {
      const article = document.createElement('article');
      article.className = `course-ai-message ${role} ${extraClass || ''}`.trim();
      const bubble = document.createElement('div');
      bubble.className = 'course-ai-bubble';
      bubble.innerHTML = markdownToHtml(content);
      article.appendChild(bubble);
      messages.appendChild(article);
      messages.scrollTop = messages.scrollHeight;
      return article;
    }

    async function askCourseAssistant(question) {
      const context = extractCourseContext();
      const loadingMessage = appendMessage('assistant', 'Je regarde le contenu de la page pour vous répondre…', 'is-loading');

      try {
        const response = await fetch(CONFIG.apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question, context })
        });

        const payload = await response.json();
        loadingMessage.remove();

        if (!response.ok) {
          throw new Error(payload.error || 'Erreur inconnue');
        }

        appendMessage('assistant', payload.answer || 'Je n’ai pas pu générer de réponse.');
      } catch (error) {
        loadingMessage.remove();
        appendMessage(
          'assistant',
          `Je n'ai pas pu répondre pour le moment. Vérifiez la variable d'environnement **OPENAI_API_KEY** sur Vercel puis réessayez.\n\nDétail technique : ${sanitizeHtml(error.message)}`
        );
      }
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const question = input.value.trim();
      if (!question) return;
      appendMessage('user', question);
      input.value = '';
      input.style.height = 'auto';
      await askCourseAssistant(question);
    });

    input.addEventListener('input', () => {
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 180) + 'px';
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createWidget);
  } else {
    createWidget();
  }
})();
