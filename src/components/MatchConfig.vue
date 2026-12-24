<script setup lang="ts">
interface Props {
  type: 'exact' | 'prefix' | 'template' | 'regex'
}
const props = defineProps<Props>()
const pattern = defineModel<string>('pattern', { required: true })

const placeholders: Record<Props['type'], string> = {
  exact: 'chat:general',
  prefix: 'chat:',
  template: '$device:{device_id}:event',
  regex: '^\\$dev:(?P<id>\\d+):',
}

const demos: Record<Props['type'], string> = {
  exact: 'channel = <code>chat:general</code> → 完全相等匹配',
  prefix: 'channel = <code>chat:general</code> / <code>chat:random</code> → 以 <code>chat:</code> 开头都匹配',
  template: 'channel = <code>$device:394:event</code> → 提取 <code>device_id = 394</code>，subject 里用 <code>{device_id}</code> 引用',
  regex: 'channel = <code>$dev:394:xxx</code> → Go regex 命名捕获组 <code>(?P<id>\\d+)</code>，提取到 <code>id = 394</code>',
}
</script>

<template>
  <div>
    <n-input
      :value="pattern"
      :placeholder="placeholders[type]"
      @update:value="(v: string) => pattern = v"
      style="max-width:480px"
    />
    <div class="match-demo">{{ demos[type] }}</div>
  </div>
</template>
