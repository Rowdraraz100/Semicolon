import { app, auth } from "./firebase.js";
import { learningCall } from "./learning-api.js";
const supported = /^(image\/(png|jpeg|webp|gif|avif)|video\/(mp4|webm|quicktime)|audio\/(mpeg|mp4|ogg|wav|webm)|application\/pdf)$/;
let sdkPromise;
async function storage() {
  sdkPromise ||= import("https://www.gstatic.com/firebasejs/13.5.0/firebase-storage.js");
  const sdk = await sdkPromise;
  const user = auth.currentUser;
  if (!user) throw new Error("Sign in first.");
  await learningCall("prepareMediaAccess");
  await user.getIdToken(true);
  if (auth.currentUser?.uid !== user.uid) throw new Error("Account changed.");
  return { ...sdk, storage: sdk.getStorage(app), uid: user.uid };
}
export async function uploadLearningMedia(file, onProgress = () => {}) {
  if (!file || !supported.test(file.type) || file.size > 100 * 1024 * 1024 || !file.size) throw new Error("Choose an image, video, audio or PDF smaller than 100 MB.");
  const sdk = await storage();
  const name = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-100);
  const target = sdk.ref(sdk.storage, "learningMedia/" + sdk.uid + "/" + crypto.randomUUID() + "-" + name);
  const task = sdk.uploadBytesResumable(target, file, { contentType: file.type, customMetadata: { originalName: file.name.slice(0, 150) } });
  await new Promise((resolve, reject) => task.on("state_changed", snapshot => onProgress(Math.round(snapshot.bytesTransferred / snapshot.totalBytes * 100)), reject, resolve));
  return sdk.getDownloadURL(target);
}
export async function listLearningMedia() {
  const sdk = await storage(), root = await sdk.listAll(sdk.ref(sdk.storage, "learningMedia"));
  const directories = await Promise.all(root.prefixes.map(prefix => sdk.list(prefix, { maxResults: 100 })));
  const files = directories.flatMap(directory => directory.items);
  return Promise.all(files.map(async file => {
    const [metadata, url] = await Promise.all([sdk.getMetadata(file), sdk.getDownloadURL(file)]);
    return { name: metadata.customMetadata?.originalName || file.name, url, size: metadata.size, type: metadata.contentType };
  }));
}
