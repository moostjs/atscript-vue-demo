<script setup lang="ts">
import { AsConsentArray, AsPasswordRules, AsQrCode, AsSsoProviders } from '@atscript/vue-aooth'
import { createDefaultTypes } from '@atscript/vue-form'
import { AsWfForm } from '@atscript/vue-wf'
import { useRoute, useRouter } from 'vue-router'

import { request } from '../api'
import Prefill from './Prefill.vue'

/** The forms of a workflow, one after the other, as the server asks for them. */
defineProps<{
  path: string
  name: string
  /** the text of the button, where the model of the form says none */
  submit?: string
  /** begins anew after a reload, instead of going on where it was */
  fresh?: boolean
  /** filled in already */
  values?: Record<string, unknown>
}>()
const emit = defineEmits<{ finished: [answer: any]; form: [context: Record<string, any> | undefined] }>()

const types = createDefaultTypes()
const components = { AsConsentArray, AsPasswordRules, AsQrCode, AsSsoProviders }
const route = useRoute()
const router = useRouter()
// a link in an email has the token of a waiting workflow
const token = typeof route.query.wfs === 'string' ? route.query.wfs : undefined
const inside = (to: string) => void router.push(to)
const forget = () => void router.replace({ query: { ...route.query, wfs: undefined } })
</script>

<template>
  <AsWfForm
    :path="path"
    :name="name"
    :types="types"
    :components="components"
    :initial-token="token"
    :fetch="request"
    :navigate="inside"
    :persist-token="fresh ? undefined : 'session'"
    first-validation="on-submit"
    @link-used="forget"
    @form="(_def: unknown, context: any) => emit('form', context)"
    @finished="(answer: any) => emit('finished', answer)"
  >
    <template v-if="values" #form.before="{ data }">
      <Prefill :data="(data as any).value" :values="values" />
    </template>
    <template #form.submit="{ disabled, loading, text }">
      <button
        type="submit"
        :disabled="disabled || loading"
        class="c8-filled scope-primary h-fingertip-m px-$l rounded-base font-600 mt-$m disabled:opacity-50"
      >
        {{ text === 'Submit' ? (submit ?? 'Next') : text }}
      </button>
    </template>
    <template v-if="$slots.finished" #wf.finished="{ response, payload }">
      <slot name="finished" :response="response as any" :payload="payload" />
    </template>
  </AsWfForm>
</template>
