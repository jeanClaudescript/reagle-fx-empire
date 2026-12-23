import dotenv from 'dotenv'

dotenv.config()

const DEFAULT_FRONTEND_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'https://reagle-fx-empire.vercel.app',
  'https://reagle-fx-empire.onrender.com',
  'https://reaglex.com',
  'https://www.reaglex.com',
]

function frontendOrigins() {
  const fromEnv = (process.env.FRONTEND_ORIGIN || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
  return [...new Set([...DEFAULT_FRONTEND_ORIGINS, ...fromEnv])]
}

export const env = {
  port: Number(process.env.PORT || 4000),
  mongodbUri: process.env.MONGODB_URI?.trim() || '',
  frontendOrigins: frontendOrigins(),
  allowVercelPreviewOrigins: (process.env.ALLOW_VERCEL_PREVIEW_ORIGINS || 'true').toLowerCase() === 'true',
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME?.trim() || '',
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY?.trim() || '',
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET?.trim() || '',
  cloudinaryFolder: process.env.CLOUDINARY_FOLDER?.trim() || 'reagle-fx',
  paymentMerchantPhone: (process.env.PAYMENT_MERCHANT_PHONE || '250789880060').replace(/\D/g, ''),
  paymentDefaultAmount: Number(process.env.PAYMENT_DEFAULT_AMOUNT || 5000),
  membershipDays: Number(process.env.MEMBERSHIP_DAYS || 60),
  paymentCurrency: process.env.PAYMENT_CURRENCY?.trim() || 'RWF',
  paymentUssdTemplate:
    process.env.PAYMENT_USSD_TEMPLATE?.trim() || '182*1*1*{phone}*{amount}#',
  paymentAirtelUssdTemplate:
    process.env.PAYMENT_AIRTEL_USSD_TEMPLATE?.trim() || '500*1*2*{phone}*{amount}#',
  referralRewardAmount: Number(process.env.REFERRAL_REWARD_AMOUNT || 1000),
  momoWebhookSecret: process.env.MOMO_WEBHOOK_SECRET?.trim() || '',
  turnUrls: (process.env.TURN_URLS || 'turn:localhost:3478')
    .split(',')
    .map((u) => u.trim())
    .filter(Boolean),
  turnUsername: process.env.TURN_USERNAME?.trim() || '',
  turnCredential: process.env.TURN_CREDENTIAL?.trim() || '',
  /** Optional — enables live candles, gold quotes, forex news (free tier at finnhub.io) */
  finnhubApiKey: process.env.FINNHUB_API_KEY?.trim() || '',
  /** Optional — Gemini AI for lesson enhancement (admin toggle; core works without it) */
  geminiApiKey: process.env.GEMINI_API_KEY?.trim() || '',
}

export function isAllowedFrontendOrigin(origin?: string) {
  if (!origin) return true
  if (env.frontendOrigins.includes(origin)) return true
  if (env.allowVercelPreviewOrigins && origin.endsWith('.vercel.app')) return true
  return false
}
