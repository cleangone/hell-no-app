import { computed, ref, onMounted } from 'vue'
import { defineStore } from 'pinia'
import { arrayUnion, arrayRemove, serverTimestamp } from "firebase/firestore"
import { useEventAccess } from './access/eventAccess'
import { isPublic } from '@/utils/utils'
import { ImageType, State } from '@/utils/constants'   

/*
   Event
      id
      name
      sortName - optional
      userId
      state: State: PUBLIC, PRIVATE
      eventDate
      desc
      itemIds[]
      images[]
         id
         itemId 
         imageType: EventImageTypes: ImageType: EVENT, HEADER, BACKGROUND
         name
         active 
         url
         thumbUrl 
         dimensions
         originalDimensions
         originalLargeThumbUrl
      dateCreated
      dateModified
      dateContentModified
*/

export const useEventStore = defineStore('event', () => {
   const eventAccess = useEventAccess()

   const addListener = async () => { eventAccess.addListener() } 
   const events = computed(() => eventAccess.records)   
   const eventIdToEvent = computed(() => { return events.value ? new Map(events.value.map((obj) => [obj.id, obj])) : new Map() })   
   function getEvent(id) { return eventIdToEvent.value ? eventIdToEvent.value.get(id) : null }

   //
   // publicEvents
   //
   const publicEvents = computed(() => { return events.value.filter(event => isPublic(event)) })
   const publicEventIdToEvent = computed(() => { return publicEvents.value ? new Map(publicEvents.value.map((obj) => [obj.id, obj])) : new Map() })   
   function getPublicEvent(id) { return publicEventIdToEvent.value ? publicEventIdToEvent.value.get(id) : null }
   
   //
   // Items
   //
   function addItemId(eventId, itemId) {
      eventAccess.update(eventId, { itemIds: arrayUnion(itemId), dateContentModified:serverTimestamp() })}

   function deleteItemId(eventId, itemId) { eventAccess.update(eventId, { itemIds: arrayRemove(itemId) }) }

   return { events, addListener, publicEvents, getEvent, getPublicEvent, addItemId, deleteItemId }
})
