const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const submitButton = form.querySelector('button[type="submit"]');
const conversation = [];

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) {
    input.focus();
    return;
  }

  appendMessage('user', userMessage);
  input.value = '';
  input.focus();

  conversation.push({ role: 'user', text: userMessage });

  const thinkingMessage = appendMessage('bot', 'Thinking...');
  setInputState(true);

  try {
    const payload = {
      conversation: conversation.map(({ role, text }) => ({ role, text })),
    };

    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const data = await response.json();
    const botReply = (data && typeof data.result === 'string' && data.result.trim()) || '';

    if (botReply) {
      updateMessage(thinkingMessage, botReply);
      conversation.push({ role: 'model', text: botReply });
    } else {
      updateMessage(thinkingMessage, 'Sorry, no response received.');
      conversation.pop();
    }
  } catch (error) {
    console.error('Failed to get AI response', error);
    updateMessage(thinkingMessage, 'Failed to get response from server.');
    conversation.pop();
  } finally {
    setInputState(false);
  }
});

function appendMessage(sender, text) {
  const message = document.createElement('div');
  message.classList.add('message', sender);
  message.textContent = text;
  chatBox.appendChild(message);
  chatBox.scrollTop = chatBox.scrollHeight;
  return message;
}

function updateMessage(element, text) {
  if (!element) return;
  element.textContent = text;
  chatBox.scrollTop = chatBox.scrollHeight;
}

function setInputState(isDisabled) {
  input.disabled = isDisabled;
  if (submitButton) {
    submitButton.disabled = isDisabled;
  }
}
