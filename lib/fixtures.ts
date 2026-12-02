export type Speaker = "you" | "them";

export type TranscriptRow = {
  id: string;
  speaker: Speaker;
  time: string;
  text: string;
  live?: boolean;
};

export type Cue = {
  label: string;
  line: string;
};

export const transcript: TranscriptRow[] = [
  {
    id: "t1",
    speaker: "you",
    time: "00:04",
    text: "Hi, this is a quick call — is now an okay time?",
  },
  {
    id: "t2",
    speaker: "them",
    time: "00:11",
    text: "Sure, go ahead.",
  },
  {
    id: "t3",
    speaker: "you",
    time: "00:18",
    text: "I work with consultants who sell on calls. I'm testing something that listens and shows one line to say next.",
  },
  {
    id: "t4",
    speaker: "them",
    time: "00:31",
    text: "How does it handle the other person's voice?",
  },
  {
    id: "t5",
    speaker: "you",
    time: "00:38",
    text: "That's what I'm testing this week. It splits the two sides and labels who said what.",
  },
  {
    id: "t6",
    speaker: "them",
    time: "00:52",
    text: "And it writes the summary afterwards?",
  },
  {
    id: "t7",
    speaker: "you",
    time: "01:01",
    text: "The transcript stays here, and you can copy a short report at the end of the call.",
  },
  {
    id: "t8",
    speaker: "them",
    time: "01:14",
    text: "What does it cost?",
  },
  {
    id: "t9",
    speaker: "you",
    time: "01:22",
    text: "Nothing yet. I'm looking for a few people to try it on real calls first.",
    live: true,
  },
];

export const cues: Cue[] = [
  {
    label: "Opening",
    line: "Hi, this is a quick call — is now an okay time?",
  },
  {
    label: "If they ask how it works",
    line: "It listens to both sides of the call and shows one line to say next.",
  },
  {
    label: "If they ask the price",
    line: "Nothing yet — I'm looking for a few people to try it on real calls first.",
  },
];
