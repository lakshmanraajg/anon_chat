const socket = io();
const roomId = location.pathname.split("/").pop();

let myKeys, myPublic;

socket.emit("join-room", roomId);

(async () => {
  myKeys = await generateKeys();
  myPublic = await exportKey(myKeys.publicKey);
})();

socket.on("peer-joined", () => {
  socket.emit("signal", myPublic);
});

socket.on("signal", async data => {
  const peerKey = await importKey(new Uint8Array(data));
  await deriveSecret(myKeys.privateKey, peerKey);

  document.getElementById("status").innerText = "Secure connection established";
  document.getElementById("chat").hidden = false;
});

async function send() {
  const input = document.getElementById("input");
  const msg = input.value.trim();
  if (!msg) return;

  const encrypted = await encrypt(msg);
  socket.emit("encrypted-message", encrypted);
  add("You", msg);
  input.value = "";
}

socket.on("encrypted-message", async payload => {
  const msg = await decrypt(payload);
  add("Peer", msg);
});

function add(who, msg) {
  const d = document.createElement("div");
  d.textContent = `${who}: ${msg}`;
  document.getElementById("messages").appendChild(d);
}
