const socket = io();

const messagesEl = document.getElementById('messages');
const input = document.getElementById('inputMsg');
const sendBtn = document.getElementById('sendBtn');
const nameModal = document.getElementById('nameModal');
const nameInput = document.getElementById('nameInput');
const joinBtn = document.getElementById('joinBtn');

// get stored name or show modal
let myName = localStorage.getItem('chat_name') || '';
if (!myName) {
  nameModal.style.display = 'flex';
} else {
  join(nameModal, myName);
}

joinBtn.addEventListener('click', () => {
  const v = (nameInput.value || '').trim();
  if (!v) return alert('ニックネームを入力してください');
  localStorage.setItem('chat_name', v);
  myName = v;
  nameModal.style.display = 'none';
  socket.emit('join', myName);
});

// also allow enter in modal input
nameInput.addEventListener('keyup', (e) => { if (e.key === 'Enter') joinBtn.click(); });

function join(modal, name) {
  if (modal) modal.style.display = 'none';
  socket.emit('join', name);
}

function formatTime(iso) {
  const d = new Date(iso);
  return d.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' });
}

function appendMessage({id, name, text, time}){
  const row = document.createElement('div');
  row.className = 'message-row ' + (name === myName ? 'right' : 'left');

  const bubble = document.createElement('div');
  bubble.className = 'bubble ' + (name === myName ? 'me' : 'other');

  const content = document.createElement('div');
  content.textContent = text;

  const meta = document.createElement('div');
  meta.className = 'time';
  meta.textContent = formatTime(time);

  bubble.appendChild(content);
  bubble.appendChild(meta);
  row.appendChild(bubble);
  messagesEl.appendChild(row);
  // scroll to bottom
  messagesEl.parentElement.scrollTop = messagesEl.parentElement.scrollHeight;
}

sendBtn.addEventListener('click', sendMessage);
input.addEventListener('keyup', (e) => { if (e.key === 'Enter') sendMessage(); });

function sendMessage(){
  const v = input.value.trim();
  if (!v) return;
  socket.emit('message', v);
  input.value = '';
}

// receive history
socket.on('history', (msgs) => {
  messagesEl.innerHTML = '';
  msgs.forEach(m => appendMessage(m));
});

socket.on('message', (m) => appendMessage(m));

socket.on('notice', (n) => {
  // optional small notice in chat
  const row = document.createElement('div');
  row.style.textAlign = 'center';
  row.style.color = 'rgba(255,255,255,0.9)';
  row.style.fontSize = '13px';
  row.style.margin = '6px 0';
  row.textContent = n.text;
  messagesEl.appendChild(row);
  messagesEl.parentElement.scrollTop = messagesEl.parentElement.scrollHeight;
});

// on reconnect, re-join with stored name so history is re-sent
socket.io.on('reconnect', () => {
  if (myName) socket.emit('join', myName);
});

// if socket connects after page load
socket.on('connect', () => {
  if (myName) socket.emit('join', myName);
});
