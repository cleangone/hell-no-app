<template>
<ion-page>
<ion-content ref="contentRef" :fullscreen="true">
   <Header>
      <template #left><BackButton/></template>
      <template #title>{{ eventName }}</template>
      <template #right>
         <ThumbSizeButton/>
      </template>
   </Header>
   <v-container class="ml-2 mr-8">
      <v-row justify="space-around">
         <ItemThumb v-for="item in displayItems" :key="item.id" :item="item" :origin="ItemOrigin.EVENT" />
      </v-row>
   </v-container>
</ion-content>  
</ion-page>
</template>

<script setup>
   import { computed, ref } from 'vue'
   import { useRoute } from 'vue-router'
   import { useEventStore } from '@/stores/eventStore'
   import { useEventMgr }   from '@/stores/eventMgr'
   import { useViewStore }  from '@/stores/viewStore'
   import { useViewMgr }    from '@/stores/viewMgr'
   import ItemThumb       from '@/components/item/thumb/ItemThumb.vue'
   import Header          from '@/components/util/Header.vue'
   import BackButton      from '@/components/util/BackButton.vue'  
   import ThumbSizeButton from '@/components/util/ThumbSizeButton.vue'
   import { isPublic } from '@/utils/utils' 
   import { ItemOrigin, Route } from '@/utils/constants'
    
   const route = useRoute()
   const eventStore = useEventStore()
   const eventMgr   = useEventMgr()
   const viewStore  = useViewStore()
   const viewMgr    = useViewMgr()
   
   const paramEvent = computed(() => {
      const event = eventStore.getEvent(route.params.id)
      viewStore.setPageName(event?.name)
      return event
   })

   const eventName  = computed(() => paramEvent.value ? paramEvent.value.name : "")
   
   const displayItems = computed(() => { 
      const items = eventMgr.getItems(route.params.id).filter(item => isPublic(item))
      viewMgr.setVisibleItems(ItemOrigin.EVENT, eventName.value, Route.EVENT.url + route.params.id, items) 
      return items
   })
</script>

<style>
</style>