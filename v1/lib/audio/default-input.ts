export async function getDefaultInputId(): Promise<string | null> {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
    return null;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const id = stream.getAudioTracks()[0]?.getSettings().deviceId ?? null;
    stream.getTracks().forEach((track) => track.stop());
    return id ?? null;
  } catch {
    return null;
  }
}
