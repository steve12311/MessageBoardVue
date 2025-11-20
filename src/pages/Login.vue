<script setup>
import * as v from 'valibot'
import {onBeforeMount, reactive} from "vue";
import axios from "axios";
import {useRouter} from "vue-router";
import TokenUtils from "../utils/TokenUtils.js";

const items = [
  {
    label: "登录",
    slot: "login"
  },
  {
    label: "注册",
    slot: "register"
  }
]
const toast = useToast()
const router = useRouter()
const loginData = reactive({
  account: '',
  password: '',
})
const registerData = reactive({
  account: '',
  password: '',
  reenteredPassword: ''
})
const loginSchema = v.object({
  account: v.pipe(v.string(), v.minLength(5, "字符串长度必须大于5个字符")),
  password: v.pipe(v.string(), v.minLength(5, "密码长度必须大于5个字符")),
})
const registerSchema = v.object({
  account: v.pipe(v.string(), v.minLength(5, "字符串长度必须大于5个字符")),
  password: v.pipe(v.string(), v.minLength(5, "密码长度必须大于5个字符")),
  reenteredPassword: v.pipe(v.string(), v.check(input => input === registerData.password, "两次输入密码不一致")),
})
onBeforeMount(() => {
  if (localStorage.getItem("token")) {
    router.push("/home")
  }
})
async function login() {
  const {data} = await axios.post("/api/login", {
    email: loginData.account,
    password: loginData.password
  })
  if (data.code === 200) {
    localStorage.setItem("token", data.data);
    toast.add({
      title: `欢迎您！${TokenUtils.parseToken(data.data).nickName}`,
    })
    await router.push("/home")
  } else {
    toast.add({
      title: "出现问题啦！请稍后重试",
      color: "error"
    })
  }
}

async function register() {
  const {data} = await axios.post("/api/register", {
    email: registerData.account,
    password: registerData.password,
    nickName: null
  })
  if (data.code === 200) {
    localStorage.setItem("token", data.data);
    toast.add({
      title: `欢迎您！${TokenUtils.parseToken(data.data).nickName}`,
    })
    await router.push("/home")
  } else {
    toast.add({
      title: "出现问题啦！请稍后重试",
      color: "error"
    })
  }
}
</script>

<template>
  <div class="flex w-full h-screen justify-center">
    <UTabs :items="items" class="w-1/3 mt-20">
      <template #login>
        <UForm :state="loginData" class="flex flex-col gap-4" @submit="login" :schema="loginSchema">
          <UFormField label="账号" name="account">
            <UInput placeholder="请输入账号..." v-model="loginData.account" class="w-full"/>
          </UFormField>
          <UFormField label="密码" name="password">
            <UInput placeholder="请输入密码..." type="password" v-model="loginData.password" class="w-full"/>
          </UFormField>
          <div class="flex justify-center">
            <UButton type="submit" class="w-20 justify-center">登录</UButton>
          </div>
        </UForm>
      </template>
      <template #register>
        <UForm :state="registerData" class="flex flex-col gap-4" @submit="register" :schema="registerSchema">
          <UFormField label="账号" name="account">
            <UInput placeholder="请输入账号..." v-model="registerData.account" class="w-full"/>
          </UFormField>
          <UFormField label="密码" name="password">
            <UInput placeholder="请输入密码..." type="password" v-model="registerData.password" class="w-full"/>
          </UFormField>
          <UFormField label="重复密码" name="reenteredPassword">
            <UInput placeholder="请再次输入密码..." type="password" v-model="registerData.reenteredPassword"
                    class="w-full"/>
          </UFormField>
          <div class="flex justify-center">
            <UButton type="submit" class="w-20 justify-center">注册</UButton>
          </div>
        </UForm>
      </template>
    </UTabs>
  </div>
</template>

<style scoped>

</style>