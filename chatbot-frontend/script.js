// Frontend chat UI (no API key here)
// - Displays user and bot messages
// - Shows loading indicator while awaiting response
// - Calls backend /chat via fetch

const messagesEl = document.getElementById('messages');
const formEl = document.getElementById('chat-form');
const inputEl = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');

function addMessage(role, text, isLoading = false) {
  const wrapper = document.createElement('div');
  wrapper.className = `message ${role}`;

  const bubble = document.createElement('div');
  bubble.className = `bubble ${role}`;

  if (isLoading) {
    bubble.classList.add('loading');
    const spinner = document.createElement('span');
    spinner.className = 'spinner';

    const label = document.createElement('span');
    label.textContent = 'Thinking…';

    bubble.appendChild(spinner);
    bubble.appendChild(label);
  } else {
    bubble.textContent = text;
  }

  wrapper.appendChild(bubble);
  messagesEl.appendChild(wrapper);
  messagesEl.scrollTop = messagesEl.scrollHeight;

  return wrapper; // Return ref for updates
}

async function sendMessage(message) {
  // Add user message
  addMessage('user', message);

  // Add bot loading placeholder
  const loadingEl = addMessage('bot', '', true);

  try {
    formEl.setAttribute('aria-busy', 'true');
    sendBtn.disabled = true;

    const res = await fetch('http://localhost:3000/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(errText || 'Request failed');
    }

    const data = await res.json();
    const reply = data?.reply || 'No response.';

    // Replace loading bubble with reply
    const bubble = loadingEl.querySelector('.bubble');
    bubble.classList.remove('loading');
    bubble.innerHTML = '';
    bubble.textContent = reply;
  } catch (err) {
    const bubble = loadingEl.querySelector('.bubble');
    bubble.classList.remove('loading');
    bubble.innerHTML = '';
    bubble.textContent = 'Error: ' + (err?.message || 'Request failed');
  } finally {
    formEl.setAttribute('aria-busy', 'false');
    sendBtn.disabled = false;
  }
}

formEl.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = inputEl.value.trim();
  if (!text) return;
  inputEl.value = '';
  sendMessage(text);
});
