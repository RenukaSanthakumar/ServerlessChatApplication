// Keep this endpoint unchanged when you configure your existing AWS API.
// Replace only the sample value with your deployed API Gateway WebSocket URL.
const WEBSOCKET_URL = "wss://your-api-id.execute-api.ap-south-1.amazonaws.com/dev";
const PREVIEW_MODE = WEBSOCKET_URL.includes("your-api-id");
const PREVIEW_STORAGE_KEY = "relay-chat-preview-messages";

const chatBox = document.getElementById("chat");
const messageInput = document.getElementById("message");
const composer = document.getElementById("composer");
const sendButton = document.getElementById("send-button");
const connectionPill = document.getElementById("connection-pill");
const connectionLabel = document.getElementById("connection-label");
const connectionNotice = document.getElementById("connection-notice");
const welcomeCard = document.getElementById("welcome-card");
const toast = document.getElementById("toast");
let socket = null;
let toastTimer = null;

function setConnectionState(state, label) {
  connectionPill.classList.remove("connected", "disconnected", "preview");
  if (state) connectionPill.classList.add(state);
  connectionLabel.textContent = label;
}

function showNotice(title, detail) {
  connectionNotice.querySelector("strong").textContent = title;
  connectionNotice.querySelector("p").textContent = detail;
  connectionNotice.hidden = false;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2600);
}

function appendMessage(text, type, timestamp = new Date().toISOString()) {
  if (welcomeCard) welcomeCard.hidden = true;
  const row = document.createElement("article");
  row.className = 'message ' + type;
  const avatar = document.createElement("span");
  avatar.className = "message-avatar";
  avatar.setAttribute("aria-hidden", "true");
  avatar.textContent = type === "sent" ? "Y" : "R";
  const content = document.createElement("div");
  content.className = "message-content";
  const meta = document.createElement("div");
  meta.className = "message-meta";
  const author = document.createElement("strong");
  author.textContent = type === "sent" ? "You" : "Room member";
  const time = document.createElement("time");
  const date = new Date(timestamp);
  time.dateTime = date.toISOString();
  time.textContent = new Intl.DateTimeFormat([], { hour: "numeric", minute: "2-digit" }).format(date);
  meta.append(author, time);
  const bubble = document.createElement("div");
  bubble.className = "message-bubble";
  bubble.textContent = text;
  content.append(meta, bubble);
  row.append(avatar, content);
  chatBox.append(row);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function restorePreviewMessages() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(PREVIEW_STORAGE_KEY) || "[]");
    if (!Array.isArray(saved)) return;
    saved.forEach((item) => {
      if (item && typeof item.text === "string" && item.text.trim()) appendMessage(item.text, "sent", item.timestamp);
    });
  } catch {
    sessionStorage.removeItem(PREVIEW_STORAGE_KEY);
  }
}

function connect() {
  if (PREVIEW_MODE) {
    setConnectionState("preview", "Preview mode");
    messageInput.disabled = false;
    sendButton.disabled = false;
    messageInput.placeholder = "Write a preview message…";
    restorePreviewMessages();
    return;
  }

  connectionNotice.classList.remove("preview-notice");
  setConnectionState("", "Connecting…");
  connectionNotice.hidden = true;
  try {
    socket = new WebSocket(WEBSOCKET_URL);
  } catch {
    setConnectionState("disconnected", "Connection error");
    messageInput.disabled = true;
    sendButton.disabled = true;
    showNotice("Could not connect", "Check the WebSocket URL and your API Gateway deployment, then refresh this page.");
    return;
  }

  socket.addEventListener("open", () => {
    setConnectionState("connected", "Connected");
    connectionNotice.hidden = true;
    messageInput.disabled = false;
    sendButton.disabled = false;
    messageInput.placeholder = "Write a message…";
  });
  socket.addEventListener("message", (event) => {
    let received = event.data;
    if (typeof received !== "string") return;
    try {
      const payload = JSON.parse(received);
      if (typeof payload.message === "string") received = payload.message;
      else if (typeof payload.body === "string") {
        const body = JSON.parse(payload.body);
        if (typeof body.message === "string") received = body.message;
      }
    } catch {
      // The API may send plain text instead of JSON.
    }
    if (received.trim()) appendMessage(received, "received");
  });
  socket.addEventListener("error", () => {
    setConnectionState("disconnected", "Connection error");
    messageInput.disabled = true;
    sendButton.disabled = true;
    showNotice("Connection interrupted", "Check that the API Gateway WebSocket API is deployed and available.");
  });
  socket.addEventListener("close", () => {
    setConnectionState("disconnected", "Disconnected");
    messageInput.disabled = true;
    sendButton.disabled = true;
    if (connectionNotice.hidden) showNotice("You are disconnected", "Refresh this page after confirming your WebSocket API is available.");
  });
}

function sendMessage(event) {
  event.preventDefault();
  const message = messageInput.value.trim();
  if (!message) return;
  if (PREVIEW_MODE) {
    appendMessage(message, "sent");
    try {
      const saved = JSON.parse(sessionStorage.getItem(PREVIEW_STORAGE_KEY) || "[]");
      saved.push({ text: message, timestamp: new Date().toISOString() });
      sessionStorage.setItem(PREVIEW_STORAGE_KEY, JSON.stringify(saved.slice(-100)));
    } catch {
      showToast("Message shown, but this browser could not save the preview history.");
    }
    messageInput.value = "";
    messageInput.focus();
    return;
  }
  if (!socket || socket.readyState !== WebSocket.OPEN) {
    showToast("Not connected yet. Check the connection status above.");
    return;
  }
  try {
    socket.send(JSON.stringify({ action: "sendMessage", receiver: "user2", message }));
    appendMessage(message, "sent");
    messageInput.value = "";
    messageInput.focus();
  } catch {
    showToast("Message was not sent. Please reconnect and try again.");
  }
}

composer.addEventListener("submit", sendMessage);
document.getElementById("new-message").addEventListener("click", () => {
  messageInput.focus();
  showToast("This demo has one shared channel: #general.");
});
connect();
