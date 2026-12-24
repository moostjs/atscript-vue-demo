import { Public } from '@aooth/auth-moost'
import { Get } from '@moostjs/event-http'
import { Controller } from 'moost'

// Shows emails instead of sending them, so that the demo needs no mail server. ONLY FOR A DEMO: whoever
// opens it can use the links. A real app calls its mail service in `sendEmail`.

export const url = process.env.TEAHOUSE_URL ?? `http://localhost:${process.env.PORT ?? 8080}`

const MOST = 50
const emails: { to: string; subject: string; text: string; link?: string; sentAt: number }[] = []

export function sendEmail(to: string, subject: string, text: string, link?: string) {
  emails.unshift({ to, subject, text, link, sentAt: Date.now() })
  emails.length = Math.min(emails.length, MOST)
}

@Controller()
export class OutboxController {
  @Get('')
  @Public()
  emails() {
    return emails
  }
}
