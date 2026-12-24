<script setup lang="ts">
import { useRouter } from 'vue-router'
import { NButton } from 'naive-ui'

const router = useRouter()
</script>

<template>
  <div style="text-align:center;padding:80px 24px">
    <h1 style="font-size:64px;margin:0;color:#bbb">404</h1>
    <p style="color:#888;margin-bottom:24px">页面不存在</p>
    <NButton type="primary" @click="router.push('/')">返回仪表盘</NButton>
  </div>
</template>
