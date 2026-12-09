<template>
   <div v-if="eventMgr.thumbEventsExist">
      <div>
         <span class="font-weight-bold">Events</span> |
         <RouterLink :to="Route.EVENTS.url">View all</RouterLink>
      </div>
      <v-container class="mt-2">
         <v-row justify="space-around">
            <EventThumb v-for="event in thumbEvents" :key="event.id" :event="event" :size="ThumbSize.MED"/>
         </v-row>
      </v-container>
   </div>
</template>

<script setup>
   import { computed, ref } from 'vue'
   import { useEventMgr } from '@/stores/eventMgr'
   import EventThumb      from './EventThumb.vue'
   import { Route, ThumbSize } from '@/utils/constants'
   
   const eventMgr = useEventMgr()
   
   const thumbEvents = computed(() => eventMgr.thumbEvents)
</script>

<style>
</style>
