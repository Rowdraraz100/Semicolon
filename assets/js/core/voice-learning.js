// Browser voice support is opt-in: no audio is captured until a learner presses
// the microphone button. Unsupported devices retain the normal text interface.
let activeRecognition;
export const voiceAvailable = () => "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
export const recognitionAvailable = () => Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
export function stopVoice() { if (voiceAvailable()) speechSynthesis.cancel(); activeRecognition?.abort(); activeRecognition = null; }
export function speakLearningText(text, language = "en", status = () => {}) {
  if (!voiceAvailable()) { status("Read-aloud is not supported by this browser."); return false; }
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(String(text).slice(0, 18000));
  const locale = language === "bn" ? "bn-BD" : "en-US";
  utterance.lang = locale; utterance.rate = .9;
  const voice = speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith(locale.slice(0,2)));
  if (voice) utterance.voice = voice;
  utterance.onstart = () => status(voice || speechSynthesis.getVoices().length === 0 ? "Reading aloud…" : "Reading with the available device voice.");
  utterance.onend = () => status("Finished reading.");
  utterance.onerror = () => status("Could not play the voice. Check your device voice settings.");
  speechSynthesis.speak(utterance); return true;
}
export function listenLearningText(language, onResult, status = () => {}) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) { status("Voice input is unavailable in this browser. You can type instead."); return false; }
  activeRecognition?.abort();
  const recognition = new Recognition(); activeRecognition = recognition;
  recognition.lang = language === "bn" ? "bn-BD" : "en-US"; recognition.interimResults = false; recognition.maxAlternatives = 1;
  recognition.onstart = () => status("Listening…");
  recognition.onresult = event => { onResult(event.results[0][0].transcript); status("Voice input captured."); };
  recognition.onerror = event => status(event.error === "not-allowed" ? "Microphone permission was not granted." : "Voice input could not complete. Try typing instead.");
  recognition.onend = () => { if (activeRecognition === recognition) activeRecognition = null; };
  try { recognition.start(); return true; } catch { status("Could not start voice input."); return false; }
}
export function attachVoiceControls(container, { text, input, language = () => document.documentElement.lang === "bn" ? "bn" : "en" } = {}) {
  const wrap = document.createElement("div"); wrap.className = "upgrade-flex voice-controls";
  const status = document.createElement("span"); status.className = "upgrade-status"; status.setAttribute("role","status");
  function action(label, fn) { const b=document.createElement("button"); b.type="button"; b.className="btn ghost"; b.textContent=label; b.onclick=fn; wrap.append(b); }
  if (text) action("🔊 Read aloud", () => speakLearningText(text(),language(),message=>status.textContent=message));
  if (input) action("🎙️ Speak", () => listenLearningText(language(),value=>{input.value=value;input.dispatchEvent(new Event("input",{bubbles:true}));},message=>status.textContent=message));
  action("Stop voice", () => { stopVoice(); status.textContent="Voice stopped."; });
  wrap.append(status); container.append(wrap); return wrap;
}
