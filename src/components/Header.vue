<script setup>
import {useRoute, useRouter} from "vue-router";
import TokenUtils from "../utils/TokenUtils.js";

const router = useRouter();
const route = useRoute();
const toast = useToast();
const user = TokenUtils.parseToken(localStorage.getItem("token"));

function logout() {
  localStorage.removeItem("token");
  toast.add({
    title: "退出成功",
    duration: 1000,
  })
  router.push("/")
}

function switchRouter() {
  if (route.path === "/home") {
    router.push("/admin")
  } else if (route.path === "/admin") {
    router.push("/home")
  }
}
</script>

<template>
  <UHeader>
    <template #title>
      <p class="h-6 w-auto">留言板</p>
    </template>
    <template #right>
      <UColorModeButton/>
      <UAvatar :alt="user.nickName" size="md"/>
      <UFieldGroup>
        <UButton v-if="user.role === 1" color="secondary" @click="switchRouter">
          {{ route.path === "/home" ? "管理" : "主页" }}
        </UButton>
        <UButton @click="logout">注销</UButton>
      </UFieldGroup>
    </template>
  </UHeader>
</template>
