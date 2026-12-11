import { voicesPtBR } from "@/lib/i18n/pt-BR";

export type CuratedVoiceOption = {
  id: string | null;
  label: string;
  description: string;
};

export const CURATED_ELEVENLABS_VOICES: CuratedVoiceOption[] = [
  {
    id: null,
    label: "Rachel",
    description: voicesPtBR.rachel,
  },
  {
    id: "EXAVITQu4vr4xnSDxMaL",
    label: "Bella",
    description: voicesPtBR.bella,
  },
  {
    id: "MF3mGyEYCl7XYWbV9V6O",
    label: "Elli",
    description: voicesPtBR.elli,
  },
  {
    id: "ErXwobaYiN019PkySvjV",
    label: "Antoni",
    description: voicesPtBR.antoni,
  },
  {
    id: "TxGEqnHWrfWFTfGW9XjX",
    label: "Josh",
    description: voicesPtBR.josh,
  },
  {
    id: "pNInz6obpgDQGcFmaJgB",
    label: "Adam",
    description: voicesPtBR.adam,
  },
];
