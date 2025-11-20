<script setup>

const props = defineProps({
  title: {
    type: String,
    required: true
  },
  type: {
    type: String
  }
})
const toast = useToast()
const model = defineModel()
const emit = defineEmits(["close"])

function submitData() {
  if (model.value === "") {
    toast.add({
      title: "内容不能为空",
      color: "error",
    })
    return
  }
  emit('close', true)
}
</script>

<template>
  <UModal
      :title="props.title"
      :dismissible="false"
      :close="()=>emit('close',false)"
  >
    <template #body>
      <template
          v-if="props.type === 'modify'|| props.type === 'forward'|| props.type === 'publish_user'|| props.type==='content'">
        <UTextarea v-model="model" class="w-full" size="xl" placeholder="请输入..." :rows="4" :maxrows="4"
                   autoresize/>
      </template>
      <template v-else-if="props.type === 'time'">
        <UCalendar range v-model="model"/>
      </template>
    </template>
    <template #footer>
      <div class="flex gap-2">
        <UButton color="neutral" label="取消" @click="emit('close', false)"/>
        <UButton label="提交" @click="submitData"/>
      </div>
    </template>
  </UModal>
</template>

<style scoped>

</style>