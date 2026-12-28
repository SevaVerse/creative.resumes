// Privacy-preserving, first-party event counts (no third-party trackers).
import type { AnalyticsEventType } from '@/types/database'
import type { SampleId } from '@/types/resume'
import { funnelMetadata, landingPage, type FunnelStep } from '@/lib/funnel'

export async function trackEvent(
  eventType: AnalyticsEventType,
  metadata?: Record<string, unknown>
): Promise<void> {
  try {
    await fetch('/api/analytics/', {
      method: 'POST',
      credentials: 'same-origin',
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event_type: eventType, metadata: metadata || null }),
    })
  } catch (error) {
    // Silently fail analytics - don't block user experience
    console.debug('Analytics tracking failed:', error)
  }
}

export async function trackPageView(): Promise<void> {
  if (typeof window === 'undefined') return
  await trackEvent('page_view', { path: window.location.pathname })
}

// sessionStorage keys: the page this tab's visit started on, and the funnel steps already counted in it.
const LANDING_KEY = 'rb_landing'
const FUNNEL_KEY = 'rb_funnel'
const PHONE_MAX_WIDTH = 767

/** Remembers the first page of this tab's visit. Called on every page; only the first call counts. */
export function recordLanding(): void {
  try {
    if (!sessionStorage.getItem(LANDING_KEY)) sessionStorage.setItem(LANDING_KEY, landingPage(window.location.pathname))
  } catch {
    // Storage blocked: the step is counted with the current page instead.
  }
}

// Also kept in memory, so typing doesn't read storage on every key and blocked storage can't repeat a step.
const counted = new Set<FunnelStep>()

/**
 * Counts one of the builder steps, at most once per tab visit. Sends only the step, the landing page,
 * phone or desktop, and for the two sample steps which sample it was: never anything typed, no visitor
 * id, and no account (see /api/analytics).
 */
export function trackFunnelStep(step: FunnelStep, sample?: SampleId): void {
  if (typeof window === 'undefined' || counted.has(step)) return
  counted.add(step)
  if (process.env.NEXT_PUBLIC_ENABLE_METRICS === 'false') return
  let landing: string = window.location.pathname
  try {
    const seen = (sessionStorage.getItem(FUNNEL_KEY) ?? '').split(',').filter(Boolean)
    if (seen.includes(step)) return
    sessionStorage.setItem(FUNNEL_KEY, [...seen, step].join(','))
    landing = sessionStorage.getItem(LANDING_KEY) ?? landing
  } catch {
    // Storage blocked: count once per page load.
  }
  const device = window.innerWidth <= PHONE_MAX_WIDTH ? 'phone' : 'desktop'
  void trackEvent(step, funnelMetadata({ landing, device, sample }))
}

export async function trackAIRewrite(fieldType: string, tone?: string): Promise<void> {
  await trackEvent('ai_rewrite', { field_type: fieldType, tone: tone || 'default' })
}

export async function trackTemplateChange(from: string, to: string): Promise<void> {
  await trackEvent('template_change', { from_template: from, to_template: to })
}

export async function trackResumeSave(resumeId: string, isNew: boolean): Promise<void> {
  await trackEvent('resume_save', { resume_id: resumeId, is_new: isNew })
}

export async function trackResumeLoad(resumeId: string): Promise<void> {
  await trackEvent('resume_load', { resume_id: resumeId })
}
