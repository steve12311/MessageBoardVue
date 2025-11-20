<script setup>
import TokenUtils from "../utils/TokenUtils.js";
import {h, onBeforeMount, onMounted, ref, resolveComponent} from "vue";
import axios from "axios";
import MessageModel from "../components/MessageModel.vue";
import {useRouter} from "vue-router";

const UButton = resolveComponent("UButton");
const router = useRouter()
const user = TokenUtils.parseToken(localStorage.getItem("token"));
const overlay = useOverlay()
const toast = useToast()
const modal = overlay.create(MessageModel)
const active = ref("1")
const items = [[
  {
    label: '留言管理',
    icon: 'i-lucide-inbox',
    onSelect() {
      active.value = '1';
      getMessagesList()
          .then(res => {
            messageList.value = res;
          })
    }
  },
  {
    label: '用户管理',
    icon: 'i-lucide-user',
    onSelect() {
      active.value = '2';
      getUserList()
          .then(res => {
            userList.value = res
          })
    }
  }
]]
const messageList = ref([])
const userList = ref([])
const messageColumns = [
  {
    accessorKey: "id",
    header: "ID"
  },
  {
    accessorKey: "content",
    header: "内容"
  },
  {
    accessorKey: "action",
    header: "操作",
    cell({row}) {
      return h(UButton, {color: "error", onClick: () => messageDel(row.getValue('id'))}, "删除")
    }
  }
]
const userColumns = [
  {
    accessorKey: "id",
    header: "ID"
  },
  {
    accessorKey: "nickName",
    header: "名称"
  },
  {
    accessorKey: "email",
    headers: "账号"
  },
  {
    accessorKey: "action",
    header: "操作",
    cell({row}) {
      return h(UButton, {
        color: "error",
        onClick: () => userDel(row.getValue('id')),
        disabled: row.getValue('id') === Number(user.id)
      }, "删除")
    }
  }
]
onBeforeMount(() => {
  if (user.role !== 1) {
    router.push("/home");
  }
})
onMounted(async () => {
  const originalData = ref([])
  originalData.value = await getMessagesList()
  for (const item of originalData.value) {
    const message = {}
    message['id'] = item.id
    message['content'] = item.content
    messageList.value.push(message)
  }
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

async function getUserList() {
  const {data} = await axios.get("/api/admin/users", {
    headers: {
      "Authorization": localStorage.getItem("token"),
    }
  })
  return data.data
}

async function messageDel(idx) {
  const instance = modal.open({
    title: "确认删除？",
    type: "delete",
  })
  const submit = await instance.result
  if (submit) {
    const {data} = await axios.delete("/api/messages/" + idx, {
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

async function userDel(idx) {
  const instance = modal.open({
    title: "确认删除？",
    type: "delete",
  })
  const submit = await instance.result
  if (submit) {
    const {data} = await axios.delete("/api/admin/users/" + idx, {
      headers: {
        "Authorization": localStorage.getItem("token"),
      }
    })
    userList.value = await getUserList()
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

function logout() {
  localStorage.removeItem("token");
  toast.add({
    title: "退出成功",
    duration: 1000,
  })
  router.push("/")
}
</script>

<template>
  <UDashboardGroup>
    <UDashboardSidebar collapsible resizable :ui="{ footer: 'border-t border-default' }">
      <template #header>
        <p class="h-6 w-auto text-xl">留言板后台管理</p>
      </template>
      <template #default="{ collapsed }">
        <UNavigationMenu v-model="active" :collapsed="collapsed" :items="items[0]" orientation="vertical"/>
      </template>
      <template #footer="{ collapsed }">
        <UPopover>
          <UButton
              color="neutral"
              variant="ghost"
              class="w-full"
              :block="collapsed"
          >
            <UAvatar :alt="user.nickName" size="md"/>
            {{ collapsed ? undefined : user.nickName }}
          </UButton>
          <template #content>
            <UFieldGroup orientation="vertical" class="w-48">
              <UButton color="info" @click="logout">注销</UButton>
              <UButton @click="router.push('/home')">主页</UButton>
            </UFieldGroup>
          </template>
        </UPopover>
      </template>
    </UDashboardSidebar>
    <UTable :data="active === '1'?messageList:userList" :columns="active === '1'?messageColumns:userColumns"
            class="flex-1"/>
  </UDashboardGroup>
</template>

<style scoped>

</style>