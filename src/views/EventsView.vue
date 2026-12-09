<template>
<ion-page>
<ion-content :fullscreen="true">
   <Header>
      <template #left><BackButton/></template>
      <template #title>{{ Route.EVENTS.display }}</template>
      <template #right><ThumbSizeButton :thumbType="ThumbType.GALLERY" class="mr-1"/></template>
   </Header>
   <v-container class="mr-6">
      <v-row justify="space-around">
         <EventThumb v-for="event in thumbEvents" :key="event.id" :event="event"/>
      </v-row>
   </v-container>
</ion-content>  
</ion-page>
</template>

<script setup>
   import { computed, ref } from 'vue'
   import { useEventMgr } from '@/stores/eventMgr'
   import EventThumb      from '@/components/event/EventThumb.vue'
   import Header          from '@/components/util/Header.vue'
   import BackButton      from '@/components/util/BackButton.vue'  
   import { Route, ThumbType } from '@/utils/constants'
   
   const eventMgr = useEventMgr()
   
   const thumbEvents = computed(() => eventMgr.thumbEvents)
</script>

<style>
</style>
