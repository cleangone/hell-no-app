<template>
   <v-card :width="cardWidth" ref="cardRef" @click="triggerAnimation" style="z-index:1" 
         :class="{ playing: isPlaying }" class="event-card">
      <div :style="{'--reveal-delay': revealDelay, '--clip-x': clipX, '--clip-y': clipY}"
            class="reveal-wrapper position-relative d-flex flex-column text-center">
         <RouterLink :to="eventUrl" class="thumb-link">
            <!-- <v-img :src="eventImage.thumbUrl"/> -->
            <CachedImg :src="eventImage.thumbUrl" class="thumb-img"/>
         </RouterLink>
         <div v-if="showText" style="position:absolute;" :style="textStyle" :class="textClass" class="text-body-2 w-100 text-white bg-black">
            <span class="font-weight-bold">{{ event.name }}</span>
         </div>
      </div>
   </v-card>
</template>

<script setup>
   import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
   import { useWindowSize } from '@vueuse/core'
   import { useViewStore }  from '@/stores/viewStore'
   import { useViewMgr }    from '@/stores/viewMgr'
   import CachedImg         from '@/components/image/CachedImg.vue'
   import { Emit, EventThumbMaxWidths, ImageType, Route, ThumbSize } from '@/utils/constants'
   
   const props = defineProps({ event: Object, size:String, dense:Boolean })
   const emit = defineEmits([ Emit.CLOSE, Emit.TOGGLE ])
   
   const { width: windowWidth } = useWindowSize()
   const viewStore = useViewStore()
   const viewMgr   = useViewMgr()
   const cardRef = ref(null)
   const imageIndex = ref(0)
   const isPlaying = ref(false)
   let hoverTimer = null
   let cycleInterval = null
   const firstReveal = ref(true)
   const revealDelay = ref('0.5s')
   const clipX = ref('50%')
   const clipY = ref('50%')

   onMounted(() => {
      triggerAnimation()
      const delay = Math.floor(Math.random() * 2001) + 4000 // random 4-6 secs
      cycleInterval = setInterval(() => {
         incrementImageIndex()
         triggerAnimation()
      }, delay)
   })

   onBeforeUnmount(() => {
      clearTimeout(hoverTimer)
      clearInterval(cycleInterval)
   })

   const triggerAnimation = () => {
      setRandomReveal()
      isPlaying.value = false
      const el = cardRef.value?.$el?.querySelector('.reveal-wrapper')
      if (el) {
         el.style.animation = 'none'
         void el.offsetWidth
         el.style.animation = ''
      }
      requestAnimationFrame(() => {
         isPlaying.value = true
      })
   }

   const setRandomReveal = () => {
      // start location - random 0-100% 
      const x = Math.floor(Math.random() * 101)
      const y = Math.floor(Math.random() * 101)
      clipX.value = `${x}%`
      clipY.value = `${y}%`

      // delay - first is random between 0.2 and 0.7 seconds 
      const delay = firstReveal.value ? (0.2 + Math.random() * 0.5).toFixed(2) : .15 
      revealDelay.value = `${delay}s`
      firstReveal.value = false
   }
   
   const eventUrl  = computed(() => Route.EVENT.url + props.event.id)
   const thumbSize = computed(() => props.size ?? (viewMgr.isXs ? viewStore.thumbSize.galleryXsSize : viewStore.thumbSize.gallerySize))
   const showText  = computed(() => thumbSize.value != ThumbSize.IMG)
   const cardWidth = computed(() => viewMgr.isXs ? 
      windowWidth.value * EventThumbMaxWidths.xsSizes.get(thumbSize.value) :
      EventThumbMaxWidths.sizes.get(thumbSize.value)
   )
   
   const cardMargin = computed(() => viewMgr.isXs ? "mb-2" : "mb-5")
   const textClass  = computed(() => props.dense || viewMgr.isXs ? "" : "py-1")
   const textStyle  = computed(() => props.dense || viewMgr.isXs ? "bottom: 2px;" : "bottom: 5px;")
   
   const eventImages = computed(() => { 
      const images = []
      const allImages = [ ...props.event.images ]
      if (props.showChildImages) { allImages.push(...childGalleryImages.value) }
      for (const image of allImages) {
         if (image.active && image.imageType == ImageType.EVENT) { images.push(image) }
      }
      if (!images.length) images.push(props.event.images[0]) 
      return images
   })

   const incrementImageIndex = () => { 
      imageIndex.value = imageIndex.value == eventImages.value.length - 1 ? 0 : imageIndex.value + 1
   }
   const eventImage = computed(() => eventImages.value[imageIndex.value])
</script>

<style scoped>
.event-card {
   border: 4px solid black !important;
   border-radius: 10px !important;
   position: relative;
   overflow: hidden;
   background-color: #000000;
   cursor: pointer;
}
.reveal-wrapper {
   width: 100%;
   height: 100%;
   clip-path: circle(0% at var(--clip-x, 50%) var(--clip-y, 50%));
}
.event-card.playing .reveal-wrapper {
  animation: expandFromRandomSpot 2.2s cubic-bezier(0.22, 1, 0.36, 1) var(--reveal-delay, 0.3s) forwards;
}
@keyframes expandFromRandomSpot {
  0%   { clip-path: circle(0% at var(--clip-x, 50%) var(--clip-y, 50%)); }
  100% { clip-path: circle(180% at var(--clip-x, 50%) var(--clip-y, 50%));}
}

.thumb-link {
  display: block;
  width: 100%;
  height: 100%;
}
.reveal-wrapper :deep(.thumb-img) {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>

