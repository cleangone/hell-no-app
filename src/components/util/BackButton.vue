<template>
   <IconButton icon="mdi-chevron-left" @click="back" class="back-btn"/>
</template>

<script setup>
   import { useIonRouter } from '@ionic/vue'

   const props = defineProps({ disableClick: Boolean })  
      
   const ionRouter = useIonRouter()
   const back = () => { if (!props.disableClick) { ionRouter.back() } }
</script>

<style scoped>
.back-btn :deep(.v-icon) {
   font-size: 2rem;
   width: 2rem;
   height: 2rem;
}
</style>