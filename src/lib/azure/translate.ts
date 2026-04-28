export interface TranslateDocumentResult {
  translatedBuffer: Buffer;
  detectedLanguage?: string;
  metadata: {
    fromLang: string;
    toLang: string;
    characterCount?: number;
    translatedAt: string;
  };
}

export async function translateDocument(
  buffer: Buffer,
  fromLang: string,
  toLang: string,
  fileName: string
): Promise<TranslateDocumentResult> {
  const endpoint =
    process.env.AZURE_TRANSLATOR_ENDPOINT ||
    "https://api.cognitive.microsofttranslator.com";
  const key = process.env.AZURE_TRANSLATOR_KEY || "";
  const region = process.env.AZURE_TRANSLATOR_REGION || "";

  if (!key || !region) {
    throw new Error(
      "Azure Translator credentials are not configured. Please set AZURE_TRANSLATOR_KEY and AZURE_TRANSLATOR_REGION environment variables."
    );
  }

  // Determine content type based on file extension
  const ext = fileName.split(".").pop()?.toLowerCase();
  const contentTypeMap: Record<string, string> = {
    txt: "text/plain",
    html: "text/html",
    htm: "text/html",
    pdf: "application/pdf",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  };

  const contentType =
    contentTypeMap[ext || "txt"] || "application/octet-stream";

  // Use Azure Document Translation API
  const translationEndpoint = `${endpoint}/translator/document:translate?api-version=2024-05-01&sourceLanguage=${fromLang}&targetLanguage=${toLang}`;

  const formData = new FormData();
  const blob = new Blob([new Uint8Array(buffer)], { type: contentType });
  formData.append("document", blob, fileName);

  const response = await fetch(translationEndpoint, {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": key,
      "Ocp-Apim-Subscription-Region": region,
    },
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Azure Translator API error: ${response.status} ${response.statusText} - ${errorText}`
    );
  }

  const translatedArrayBuffer = await response.arrayBuffer();
  const translatedBuffer = Buffer.from(translatedArrayBuffer);

  return {
    translatedBuffer,
    metadata: {
      fromLang,
      toLang,
      translatedAt: new Date().toISOString(),
    },
  };
}

export const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English" },
  { code: "es", name: "Spanish" },
  { code: "fr", name: "French" },
  { code: "de", name: "German" },
  { code: "it", name: "Italian" },
  { code: "pt", name: "Portuguese" },
  { code: "nl", name: "Dutch" },
  { code: "pl", name: "Polish" },
  { code: "ru", name: "Russian" },
  { code: "ja", name: "Japanese" },
  { code: "ko", name: "Korean" },
  { code: "zh-Hans", name: "Chinese (Simplified)" },
  { code: "zh-Hant", name: "Chinese (Traditional)" },
  { code: "ar", name: "Arabic" },
  { code: "hi", name: "Hindi" },
  { code: "tr", name: "Turkish" },
  { code: "sv", name: "Swedish" },
  { code: "da", name: "Danish" },
  { code: "fi", name: "Finnish" },
  { code: "nb", name: "Norwegian" },
  { code: "cs", name: "Czech" },
  { code: "sk", name: "Slovak" },
  { code: "ro", name: "Romanian" },
  { code: "hu", name: "Hungarian" },
  { code: "uk", name: "Ukrainian" },
  { code: "he", name: "Hebrew" },
  { code: "th", name: "Thai" },
  { code: "vi", name: "Vietnamese" },
  { code: "id", name: "Indonesian" },
  { code: "ms", name: "Malay" },
];
