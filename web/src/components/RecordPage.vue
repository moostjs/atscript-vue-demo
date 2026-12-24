<script setup lang="ts">
import { VersionMismatchError } from '@atscript/db-client'
import { createFormData, createFormDef, deserializeServedType, type FormDef } from '@atscript/ui'
import { AsForm, createDefaultTypes } from '@atscript/vue-form'
import { ref, shallowRef } from 'vue'
import { useRouter } from 'vue-router'

import { clientOf } from '../api'
import { toast } from '../toasts'
import type { PageName } from '../source'
import MadeOf from './MadeOf.vue'

/** A page with the form of any table, for a new row ("new") or a stored one. */
const props = defineProps<{ title: string; url: string; back: string; id: string; madeOf: PageName }>()

const router = useRouter()
const client = clientOf(props.url)
const types = createDefaultTypes()
const isNew = props.id === 'new'

const def = shallowRef<FormDef>()
const data = ref<{ value: unknown }>()
const errors = ref<Record<string, string>>({})
const problem = ref('')
const mayWrite = ref(false)

async function load() {
  const meta = await client.meta()
  const type = deserializeServedType(meta.type)
  mayWrite.value = !!(isNew ? meta.crud.insert : meta.crud.update)
  const stored = isNew ? undefined : await client.one(props.id as never)
  if (!isNew && !stored) {
    problem.value = 'There is no such row, or it is not for you to see.'
    return
  }
  def.value = createFormDef(type, {
    mode: isNew ? 'create' : 'edit',
    versionColumn: meta.versionColumn,
    metaFields: meta.fields,
  })
  data.value = isNew ? createFormData(type) : { value: stored }
}
load().catch(error => (problem.value = error.message))

async function save(row: unknown) {
  errors.value = {}
  try {
    await (isNew ? client.insert(row as never) : client.update(row as never))
    toast(true, 'Saved')
    await router.push(props.back)
  } catch (error: any) {
    if (error instanceof VersionMismatchError) {
      problem.value = 'Someone else has changed this in the meantime. Load the page again to see it.'
      return
    }
    // the server names the field each error is about
    const list: { path: string; message: string }[] = error.body?.errors ?? error.errors ?? []
    errors.value = Object.fromEntries(list.map(one => [one.path, one.message]))
    if (list.length === 0) problem.value = error.message
  }
}
</script>

<template>
  <div class="flex-1 overflow-y-auto">
    <div class="page-narrow">
      <RouterLink :to="back" class="hint no-underline"><span class="i-ph:arrow-left inline-block align-middle mr-$xs" />Back</RouterLink>
      <div>
        <h1 class="page-title">{{ title }}</h1>
        <MadeOf :page="madeOf" />
      </div>
      <p v-if="problem" class="scope-error text-current-hl m-0" role="alert">{{ problem }}</p>
      <div v-if="def && data" class="card">
        <fieldset :disabled="!mayWrite" class="border-0 p-0 m-0 min-w-0">
          <AsForm
            :def="def"
            :form-data="data"
            :types="types"
            :errors="errors"
            :hide-submit="!mayWrite"
            hide-root-title
            default-open-sections
            first-validation="on-submit"
            @submit="save"
          >
            <template #form.submit>
              <button type="submit" class="c8-filled scope-primary h-fingertip-m px-$l rounded-base font-600 mt-$m">Save</button>
            </template>
          </AsForm>
        </fieldset>
      </div>
      <slot />
    </div>
  </div>
</template>
