<template>
   <div v-if="div" @click="showFullscreen=true" class="w-100 pb-5" v-bind="$attrs">
      <v-icon :icon="icon" style="background-color:var(--c-link-bg)" class="expand-icon"/>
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
.expand-icon {
  display: inline-flex !important;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: var(--c-link);
  padding: 2px !important;
  margin-left: 3px !important;
  margin-top:  3px !important;
}
</style>
