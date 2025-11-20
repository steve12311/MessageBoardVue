<script setup>
import {onBeforeMount, onMounted, reactive, ref} from 'vue'
import axios from "axios";
import TokenUtils from "../utils/TokenUtils.js";
import MessageModel from "../components/MessageModel.vue";
import {useRouter} from "vue-router";

const messageList = ref([])
const writeData = ref("")
const modifyData = ref("")
const toast = useToast();
const overlay = useOverlay()
const modal = overlay.create(MessageModel)
const router = useRouter()
const search = ref("")
const user = TokenUtils.parseToken(localStorage.getItem("token"));
onBeforeMount(() => {
  if (!localStorage.getItem("token")) {
    router.push("/")
  }
})
onMounted(async () => {
  messageList.value = await getMessagesList()
})

async function getMessagesList() {
  const {data} = await axios.get("/api/messages", {
    headers: {
      "Content-Type": "application/json",
      "Authorization": localStorage.getItem("token"),
    },
  })
  return data.data;
}

async function uploadWriteData() {
  const preparedData = {
    id: null,
    sourceUserId: Number(user.id),
    sourceMessageId: null,
    publishUserId: Number(user.id),
    title: null,
    content: writeData.value,
  }
  const {data} = await axios.post("/api/messages", preparedData, {
    headers: {
      "Content-Type": "application/json",
      "Authorization": localStorage.getItem("token"),
    },
  })
  if (data.code === 200) {
    toast.add({
      title: "留言成功"
    })
    messageList.value = await getMessagesList()
    writeData.value = "";
  } else {
    toast.add({
      title: "出错啦！请稍后重试"
    })
  }
}

async function forwardMessage(message) {
  const prepare = reactive({
    ...message
  })
  prepare.title = message.content
  prepare.content = null
  prepare.sourceUserId = message.publishUserId
  prepare.sourceUserName = message.publishUserName
  prepare.publishUserName = user.nickName
  prepare.publishUserId = user.id
  prepare.sourceMessageId = message.id
  prepare.id = null
  prepare.modifyTime = null
  prepare.publishTime = null
  const instance = modal.open({
    title: "转发留言",
    type: "forward",
    modelValue: prepare.content,
    'onUpdate:modelValue': (instance) => {
      prepare.content = instance
    }
  })
  const submit = await instance.result
  if (submit) {
    const {data} = await axios.post("/api/messages", prepare, {
      headers: {
        "Authorization": localStorage.getItem("token"),
      }
    })
    messageList.value = await getMessagesList()
    if (data.code === 200) {
      toast.add({
        title: "转发成功",
      })
    } else {
      toast.add({
        title: "出现问题，请稍后重试",
        color: "error"
      })
    }
  }
}

async function modifyMessage(message) {
  modifyData.value = message.content
  const instance = modal.open({
    title: "修改留言",
    type: "modify",
    modelValue: modifyData,
    'onUpdate:modelValue': (instance) => {
      modifyData.value = instance
    }
  })
  const submit = await instance.result
  if (submit) {
    message.content = modifyData.value
    const {data} = await axios.post("/api/messages", message, {
      headers: {
        "Authorization": localStorage.getItem("token"),
      }
    })
    messageList.value = await getMessagesList()
    if (data.code === 200) {
      toast.add({
        title: "修改成功",
      })
    } else {
      toast.add({
        title: "出现问题，请稍后重试",
        color: "error"
      })
    }
  }
}

async function deleteMessage(message) {
  const instance = modal.open({
    title: "确认删除？",
    type: "delete",
  })
  const submit = await instance.result
  if (submit) {
    const {data} = await axios.delete("/api/messages/" + message.id, {
      headers: {
        "Authorization": localStorage.getItem("token"),
      }
    })
    messageList.value = await getMessagesList()
    if (data.code === 200) {
      toast.add({
        title: "删除成功",
      })
    } else {
      toast.add({
        title: "出现问题，请稍后重试",
        color: "error"
      })
    }
  }
}

async function userSearch(type) {
  if (type === "all") {
    messageList.value = await getMessagesList()
    return
  }
  const instance = modal.open({
    title: "搜索",
    type: type,
    modelValue: search,
    'onUpdate:modelValue': (instance) => {
      search.value = instance
    }
  })
  const submit = await instance.result
  if (submit) {
    if (type === "time") {
      const start = new Date(search.value.start.year, search.value.start.month - 1, search.value.start.day, 0, 0).getTime()
      const end = new Date(search.value.end.year, search.value.end.month - 1, search.value.end.day, 0, 0).getTime()
      search.value = `${start}-${end}`
    }
    const {data} = await axios.get("/api/messages/search", {
      params: {
        type,
        value: search.value,
      },
      headers: {
        "Authorization": localStorage.getItem("token"),
      }
    })
    messageList.value = data.data
    if (data.code !== 200) {
      toast.add({
        title: "出现问题，请稍后重试",
        color: "error"
      })
    }
  }
}
</script>

<template>
  <div class="w-full h-full">
    <Header></Header>
    <UFieldGroup class="w-full justify-center my-5">
      <UTextarea v-model="writeData" class="w-1/2" size="xl" placeholder="请输入留言吧..." :rows="1" :maxrows="1"
                 autoresize/>
      <UButton @click="uploadWriteData">写好啦</UButton>
    </UFieldGroup>
    <UFieldGroup class="mx-5">
      <UButton @click="userSearch('all')">全部</UButton>
      <UButton @click="userSearch('publish_user')">按作者搜索</UButton>
      <UButton @click="userSearch('content')">按内容搜索</UButton>
      <UButton @click="userSearch('time')">按时间搜索</UButton>
    </UFieldGroup>
    <div class="grid grid-cols-3 gap-4 items-start p-5 box-border">
      <template v-for="(item,index) in messageList" :key="index">
        <UCard variant="subtle">
          <template #header>
            <span class="text-sm">{{ item.publishUserName }}：</span>
            <template v-if="item.sourceMessageId !== null">
              <span class="text-sm">转发自({{ item.sourceUserName }})</span>
              <p class="text-sm mt-5">{{ item.title }}</p>
            </template>
          </template>
          <p class="text-xl min-h-32">{{ item.content }}</p>
          <template #footer>
            <div class="flex justify-end h-8">
              <UFieldGroup>
                <UButton color="secondary" v-if="item.publishUserId === Number(user.id)" @click="modifyMessage(item)">
                  修改
                </UButton>
                <UButton color="error" v-if="item.publishUserId === Number(user.id)" @click="deleteMessage(item)">删除
                </UButton>
                <UButton v-if="item.publishUserId !== Number(user.id)" @click="forwardMessage(item)">转发</UButton>
              </UFieldGroup>
            </div>
          </template>
        </UCard>
      </template>
    </div>

  </div>
</template>

<style scoped>
</style>