import { ArbacAction, ArbacResource } from '@aooth/arbac-moost'
import { WfTriggerProvider } from '@aooth/auth-moost'
import { HttpError, Post } from '@moostjs/event-http'
import { Controller } from 'moost'

/** The forms of a workflow are asked for and sent here, one after the other. Each step asks for its own rights. */
@Controller()
@ArbacResource('Workflows')
export class WorkflowsController {
  constructor(private readonly waiting: WfTriggerProvider) {}

  @Post('')
  @ArbacAction('next')
  next() {
    return this.waiting.handle({
      allow: ['orders/new'],
      // a link works once. It is still good for the admin after someone opened it who may not approve
      restoreOnError: error => error instanceof HttpError && error.body.statusCode === 403,
      maxRestores: 20,
    })
  }
}
