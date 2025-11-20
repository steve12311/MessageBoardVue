<script setup>
const toaster = {expand: false, position: 'top-center'}
</script>

<template>
  <UApp :toaster="toaster">
    <RouterView/>
  </UApp>
</template>

<style scoped>

</style>
