export interface LicenseData {
  licenseKey: string;
  userId: string;
  usageCount: number;
  usageLimit: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  plan: "free" | "basic" | "pro";
}

export interface TranslationMetadata {
  translationId: string;
  userId: string;
  licenseKey: string;
  inputFileName: string;
  outputFileName: string;
  fromLang: string;
  toLang: string;
  status: "pending" | "processing" | "completed" | "failed";
  createdAt: string;
  completedAt?: string;
  inputS3Key: string;
  outputS3Key: string;
  error?: string;
}

export interface UserData {
  userId: string;
  email: string;
  licenseKeys: string[];
  createdAt: string;
  updatedAt: string;
}

export interface TranslationResult {
  translationId: string;
  outputFileName: string;
  downloadUrl: string;
  metadata: TranslationMetadata;
}

export interface PaymentSession {
  sessionId: string;
  userId: string;
  amount: number;
  status: "pending" | "completed" | "failed";
  createdAt: string;
}
