import mongoose from 'mongoose'
import { env } from '../config/env.js'
import { ensureReferralRewardIndexes } from './referralIndexes.js'

let lastConnectionError: string | null = null
let retryTimer: ReturnType<typeof setTimeout> | null = null
let connecting = false

export function getLastConnectionError() {
  return lastConnectionError
}

/** True when mongoose has an open connection (including after automatic reconnect). */
export function isDatabaseReady() {
  return mongoose.connection.readyState === 1
}

async function connectOnce() {
  if (!env.mongodbUri) return false
  if (mongoose.connection.readyState === 1) return true
  if (connecting) return false
  connecting = true
  try {
    mongoose.set('strictQuery', true)
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 15_000,
      heartbeatFrequencyMS: 10_000,
    })
    lastConnectionError = null
    console.log('MongoDB connected')
    try {
      await ensureReferralRewardIndexes()
    } catch (indexErr) {
      console.warn('Referral index sync warning:', indexErr)
    }
    return true
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown connection error'
    lastConnectionError = message
    console.error('MongoDB connection failed. Retrying in the background.', message)
    return false
  } finally {
    connecting = false
  }
}

function scheduleRetry() {
  if (!env.mongodbUri || retryTimer || mongoose.connection.readyState === 1) return
  retryTimer = setTimeout(() => {
    retryTimer = null
    void connectOnce()
  }, 8_000)
}

export async function connectDatabase(): Promise<boolean> {
  lastConnectionError = null

  if (!env.mongodbUri) {
    console.warn('MONGODB_URI is missing. Backend started in limited mode (no DB-backed routes).')
    return false
  }

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected — reconnecting')
    scheduleRetry()
  })
  mongoose.connection.on('error', (error) => {
    lastConnectionError = error instanceof Error ? error.message : 'MongoDB error'
    console.error('MongoDB error:', lastConnectionError)
  })

  const ok = await connectOnce()
  if (!ok) scheduleRetry()
  return ok
}
