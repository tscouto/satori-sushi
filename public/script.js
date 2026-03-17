document.addEventListener('DOMContentLoaded', () => {
    const feedbackForm = document.getElementById('feedback-form');
    const formMessage = document.getElementById('form-message');
    const feedbacksList = document.getElementById('feedbacks-list');
    
    // API URL - change if deployed elsewhere
    const API_URL = 'http://localhost:3000/api/feedbacks';
    // Render a single feedback card
    const createFeedbackCard = (feedback) => {
        const date = new Date(feedback.created_at).toLocaleDateString('pt-BR', {
            year: 'numeric', month: 'short', day: 'numeric'
        });
        
        let starsHtml = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= feedback.rating) {
                starsHtml += '<i class="fas fa-star"></i>';
            } else {
                starsHtml += '<i class="far fa-star"></i>';
            }
        }

        return `
            <div class="feedback-card">
                <div class="feedback-stars">${starsHtml}</div>
                <div class="feedback-comment">"${feedback.comment}"</div>
                <div class="feedback-date">${date}</div>
            </div>
            `;
    };

    // Load feedbacks from the API
    const loadFeedbacks = async () => {
        try {
            const response = await fetch(API_URL);
            if (!response.ok) throw new Error('Falha ao carregar as avaliações.');
            
            const data = await response.json();
            
            if (data.length === 0) {
                feedbacksList.innerHTML = '<div class="feedback-card"><p style="color: #a0a0a0;">Nenhuma avaliação ainda. Seja o primeiro a avaliar!</p></div>';
                return;
            }

            feedbacksList.innerHTML = data.map(createFeedbackCard).join('');
        } catch (error) {
            console.error('Erro:', error);
            feedbacksList.innerHTML = '<div class="feedback-card" style="border-left-color: #e74c3c;"><p>Erro ao carregar as avaliações. O servidor pode estar offline.</p></div>';
        }
    };

    // Submit new feedback
    feedbackForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const ratingInput = document.querySelector('input[name="rating"]:checked');
        const commentInput = document.getElementById('comment');
        
        if (!ratingInput) {
            formMessage.textContent = 'Por favor, selecione uma nota nas estrelas.';
            formMessage.className = 'form-message error-msg';
            return;
        }

        const feedbackData = {
            rating: parseInt(ratingInput.value),
            comment: commentInput.value
        };

        const submitBtn = document.querySelector('.submit-btn');
        submitBtn.textContent = 'Enviando...';
        submitBtn.disabled = true;

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(feedbackData)
            });

            if (!response.ok) throw new Error('Falha ao enviar a avaliação.');

            // Success
            formMessage.textContent = 'Avaliação enviada com sucesso! Muito obrigado.';
            formMessage.className = 'form-message success-msg';
            
            // Reset form
            feedbackForm.reset();
            
            // Reload list (adds newly created feedback at the top since API returns DESC)
            await loadFeedbacks();
            
            // Clear success message after 3 seconds
            setTimeout(() => {
                formMessage.textContent = '';
                formMessage.className = 'form-message';
            }, 3000);

        } catch (error) {
            console.error('Erro:', error);
            formMessage.textContent = 'Erro ao enviar. Tente novamente mais tarde.';
            formMessage.className = 'form-message error-msg';
        } finally {
            submitBtn.textContent = 'Enviar Feedback';
            submitBtn.disabled = false;
        }
    }); 

    // Initial load
    loadFeedbacks();
});
