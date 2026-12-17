<template>
   <div v-if="div" @click="showFullscreen=true" class="w-100 pb-5" v-bind="$attrs">
     <v-btn :icon="icon" variant="text" density="compact" class="blue-dk div-btn ma-1 pa-1"/>
   </div>
   <IconButton v-else @click="showFullscreen=true" :icon="icon" sm :buttonClass="buttonClass"/> 
   
   <v-dialog v-model="showFullscreen" fullscreen :scrim="false">
      <FullscreenItems :items="items" :item="item" :zoom="zoom" :play="play" :backgroundImage="backgroundImage" @done="showFullscreen=false"/>
   </v-dialog>
</template>

<script setup>
   import { computed, ref } from 'vue'
   import FullscreenItems from './FullscreenItems.vue'
   import IconButton      from '@/components/util/IconButton.vue'
   
   const props = defineProps({ 
      items:Array, item:Object, backgroundImage:Object, 
      div:Boolean, zoom:Boolean, play:Boolean,
      buttonClass: { type: String, default: '' },
    })   

   const showFullscreen = ref(false)
   const icon = computed(() => props.play ? "mdi-play" : "mdi-arrow-expand")
</script>

<style scoped>
.div-btn { 
   background-color: white; 
}
</style>
