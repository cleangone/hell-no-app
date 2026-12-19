<template>
   <v-list v-model:selected="selectedOptions" select-strategy="leaf" @click.stop>
      <v-list-item-title class="ma-2 font-weight-bold">Thumbnails</v-list-item-title>     
      <v-list-item v-for="option in options" :key="option" :title="option" :value="option">
         <template v-slot:prepend="{ isSelected }">
            <v-list-item-action start>
               <v-checkbox-btn :model-value="isSelected"></v-checkbox-btn>
            </v-list-item-action>
         </template>
      </v-list-item>
   </v-list>
</template>

<script setup>
   import { computed } from 'vue'
   import { useViewStore } from '@/stores/viewStore'
   import { useViewMgr }   from '@/stores/viewMgr'
   import { ItemThumbOptions as ThumbOptions } from '@/utils/constants'

   const viewStore = useViewStore()
   const viewMgr   = useViewMgr()
   
   const allOptions  = [ ThumbOptions.TITLE, ThumbOptions.ARTIST, ThumbOptions.YEAR, ThumbOptions.USER, ThumbOptions.UPDATED ]
   const soloOptions = [ ThumbOptions.TITLE, ThumbOptions.ARTIST, ThumbOptions.YEAR, ThumbOptions.UPDATED ]

   const options = computed(() => viewMgr.solo ? soloOptions : allOptions)

   const selectedOptions = computed({ 
      get() { return viewStore.itemThumbOptions },
      set(options) { viewStore.setItemThumbOptions(options) } 
   })
</script>

<style>
</style>
