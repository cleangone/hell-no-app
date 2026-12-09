import { computed } from 'vue'
import { defineStore } from 'pinia'
import { useEventStore } from '@/stores/eventStore'
import { useItemStore }  from '@/stores/itemStore'
import { ImageType } from '@/utils/constants'

export const useEventMgr = defineStore('eventMgr', () => {  
   const eventStore = useEventStore()   
   const itemStore  = useItemStore()   
       
   const eventIdToItems = computed(() => { 
      const idToItems = new Map() 

      for (const event of eventStore.events) { 
         const items = []
         for (const itemId of event.itemIds) { 
            items.push(itemStore.getItem(itemId))
         }
         idToItems.set(event.id, items) 
      }

      return idToItems
   })

   function getItems(eventId) { return eventIdToItems.value.get(eventId) }
   
   const thumbEventsExist = computed(() => thumbEvents.value.length > 0)   
   const thumbEvents = computed(() => { 
      const events = []
      for (const event of eventStore.publicEvents) { 
         for (const image of event.images) { 
            if (image.imageType == ImageType.EVENT && image.active) {
               events.push(event)
               break;
            }
         }
      }
      return events
   })

   return { getItems, thumbEvents, thumbEventsExist }
})
